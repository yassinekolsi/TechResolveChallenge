import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { CAMERAS } from "@/lib/cameras";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ZoneRow = { camera_id: string; count: number };

export async function GET() {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const rows = db
      .prepare(
        `SELECT camera_id, COUNT(*) as count
         FROM incidents
         WHERE created_at > ?
         GROUP BY camera_id`
      )
      .all(since) as ZoneRow[];

    const countByCamera = new Map(rows.map((r) => [r.camera_id, r.count]));

    // Group cameras by zone
    const zoneMap = new Map<string, { cameraIds: string[]; incidents: number }>();
    for (const cam of CAMERAS) {
      const existing = zoneMap.get(cam.zone) ?? { cameraIds: [], incidents: 0 };
      existing.cameraIds.push(cam.id);
      existing.incidents += countByCamera.get(cam.id) ?? 0;
      zoneMap.set(cam.zone, existing);
    }

    const zones = Array.from(zoneMap.entries()).map(([name, data], i) => {
      const count = data.incidents;
      const riskLevel: "low" | "medium" | "high" =
        count >= 5 ? "high" : count >= 2 ? "medium" : "low";
      return {
        id: `ZONE-${String(i + 1).padStart(3, "0")}`,
        name,
        riskLevel,
        cameraCount: data.cameraIds.length,
        incidentCount24h: count,
      };
    });

    return NextResponse.json(zones);
  } catch (error) {
    console.error("[API/risk-map] failed:", error);
    return NextResponse.json([], { status: 200 });
  }
}
