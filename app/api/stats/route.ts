import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type StatsRow = {
  total: number;
  critical: number;
  warning: number;
  resolved: number;
};

type AvgRow = {
  avg_seconds: number | null;
};

export async function GET() {
  try {
    const stats = db
      .prepare(
        `SELECT
          COUNT(*) as total,
          SUM(CASE WHEN severity = 'CRITICAL' THEN 1 ELSE 0 END) as critical,
          SUM(CASE WHEN severity = 'WARNING' THEN 1 ELSE 0 END) as warning,
          SUM(CASE WHEN status IN ('RESOLVED', 'CONFIRMED', 'DISMISSED') THEN 1 ELSE 0 END) as resolved
        FROM incidents
        WHERE created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-24 hours')`
      )
      .get() as StatsRow;

    const avgRow = db
      .prepare(
        `SELECT AVG((julianday(resolved_at) - julianday(created_at)) * 86400) as avg_seconds
         FROM incidents
         WHERE resolved_at IS NOT NULL
           AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-24 hours')`
      )
      .get() as AvgRow;

    let avgResponseTime = "—";
    if (avgRow?.avg_seconds != null && avgRow.avg_seconds > 0) {
      const secs = Math.round(avgRow.avg_seconds);
      if (secs < 60) avgResponseTime = `${secs}s`;
      else if (secs < 3600) avgResponseTime = `${Math.floor(secs / 60)}m ${secs % 60}s`;
      else avgResponseTime = `${Math.floor(secs / 3600)}h ${Math.floor((secs % 3600) / 60)}m`;
    }

    return NextResponse.json({
      total24h: stats.total ?? 0,
      critical: stats.critical ?? 0,
      warning: stats.warning ?? 0,
      resolved: stats.resolved ?? 0,
      avgResponseTime,
    });
  } catch (error) {
    console.error("[API/stats] failed:", error);
    return NextResponse.json(
      { total24h: 0, critical: 0, warning: 0, resolved: 0, avgResponseTime: "—" },
      { status: 200 }
    );
  }
}
