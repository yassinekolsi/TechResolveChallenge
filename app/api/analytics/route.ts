import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const range = searchParams.get("range") ?? "24h";

    const intervalMap: Record<string, string> = {
      "24h": "-24 hours",
      "7d": "-7 days",
      "30d": "-30 days",
      "90d": "-90 days",
    };
    const interval = intervalMap[range] ?? "-24 hours";

    // Hourly incident counts for the selected period
    const hourlyRows = db
      .prepare(
        `SELECT
          strftime('%H:00', created_at) as hour,
          COUNT(*) as incidents,
          SUM(CASE WHEN severity = 'CRITICAL' THEN 1 ELSE 0 END) as alerts
        FROM incidents
        WHERE created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', ?)
        GROUP BY strftime('%H', created_at)
        ORDER BY strftime('%H', created_at) ASC`
      )
      .all(interval) as { hour: string; incidents: number; alerts: number }[];

    // Daily breakdown by severity for weekly view
    const weeklyRows = db
      .prepare(
        `SELECT
          strftime('%w', created_at) as dow,
          SUM(CASE WHEN severity = 'CRITICAL' THEN 1 ELSE 0 END) as critical,
          SUM(CASE WHEN severity = 'WARNING' THEN 1 ELSE 0 END) as warning
        FROM incidents
        WHERE created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-7 days')
        GROUP BY strftime('%w', created_at)
        ORDER BY strftime('%w', created_at) ASC`
      )
      .all() as { dow: string; critical: number; warning: number }[];

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const weeklyTrends = weeklyRows.map((r) => ({
      day: dayNames[Number(r.dow)] ?? r.dow,
      critical: r.critical,
      warning: r.warning,
      info: 0,
    }));

    // Incidents by type
    const typeRows = db
      .prepare(
        `SELECT
          type,
          COUNT(*) as count
        FROM incidents
        WHERE created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', ?)
        GROUP BY type
        ORDER BY count DESC`
      )
      .all(interval) as { type: string; count: number }[];

    const totalByType = typeRows.reduce((s, r) => s + r.count, 0);
    const incidentsByType = typeRows.map((r) => ({
      type: r.type,
      count: r.count,
      percentage: totalByType > 0 ? Math.round((r.count / totalByType) * 100) : 0,
    }));

    // Camera efficiency — top cameras by detection count
    const cameraRows = db
      .prepare(
        `SELECT
          camera_label as camera,
          COUNT(*) as detections,
          SUM(CASE WHEN status = 'DISMISSED' THEN 1 ELSE 0 END) as falsePositives
        FROM incidents
        WHERE created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', ?)
        GROUP BY camera_label
        ORDER BY detections DESC
        LIMIT 5`
      )
      .all(interval) as { camera: string; detections: number; falsePositives: number }[];

    // Real AI accuracy from user-reviewed incidents
    const reviewRow = db
      .prepare(
        `SELECT
          SUM(CASE WHEN status = 'CONFIRMED' THEN 1 ELSE 0 END) as confirmed,
          SUM(CASE WHEN status = 'DISMISSED' THEN 1 ELSE 0 END) as dismissed,
          COUNT(*) as total
        FROM incidents
        WHERE created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', ?)`
      )
      .get(interval) as { confirmed: number; dismissed: number; total: number };

    const reviewed = (reviewRow.confirmed ?? 0) + (reviewRow.dismissed ?? 0);
    const accuracy = reviewed > 0 ? Math.round(((reviewRow.confirmed ?? 0) / reviewed) * 100) : null;
    const falsePositiveRate = reviewed > 0 ? Math.round(((reviewRow.dismissed ?? 0) / reviewed) * 100) : null;

    return NextResponse.json({
      hourlyIncidents: hourlyRows,
      weeklyTrends,
      incidentsByType,
      cameraEfficiency: cameraRows,
      aiMetrics: {
        accuracy,
        falsePositiveRate,
        truePositiveRate: accuracy,
        confirmed: reviewRow.confirmed ?? 0,
        dismissed: reviewRow.dismissed ?? 0,
        reviewed,
        total: reviewRow.total ?? 0,
      },
    });
  } catch (error) {
    console.error("[API/analytics] failed:", error);
    return NextResponse.json(
      { hourlyIncidents: [], weeklyTrends: [], incidentsByType: [], cameraEfficiency: [] },
      { status: 200 }
    );
  }
}
