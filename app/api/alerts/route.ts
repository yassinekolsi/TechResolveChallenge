import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCameraByLabel } from "@/lib/cameras";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AlertPayload = {
  type?: string;
  severity?: "CRITICAL" | "WARNING";
  camera_id?: string;
  camera_label?: string;
  // Legacy fields from old Python backend — still accepted
  location?: string;
  deviceId?: string;
  confidence?: number;
  timestamp?: string;
  description?: string;
  image_url?: string;
  video_url?: string;
};

function toSeverity(input?: string): "CRITICAL" | "WARNING" {
  return input === "WARNING" ? "WARNING" : "CRITICAL";
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as AlertPayload;

    if (!body.type) {
      return NextResponse.json(
        { success: false, error: "Missing required field: type" },
        { status: 400 }
      );
    }

    // Resolve camera info — prefer explicit fields, fall back to legacy ones
    const rawLabel = body.camera_label ?? body.location ?? body.deviceId ?? "Unknown Camera";
    const camera = getCameraByLabel(rawLabel);
    const cameraId = body.camera_id ?? camera?.id ?? rawLabel;
    const cameraLabel = camera?.name ?? rawLabel;

    const confidence =
      typeof body.confidence === "number"
        ? Math.max(0, Math.min(100, body.confidence <= 1 ? parseFloat((body.confidence * 100).toFixed(1)) : parseFloat(body.confidence.toFixed(1))))
        : 0;

    const description =
      body.description ??
      [
        `${body.type} detected`,
        rawLabel !== "Unknown Camera" ? `location=${rawLabel}` : null,
        confidence > 0 ? `confidence=${confidence}%` : null,
        body.timestamp ? `timestamp=${body.timestamp}` : null,
      ]
        .filter(Boolean)
        .join(" | ");

    const id = db
      .prepare(
        `INSERT INTO incidents (camera_id, camera_label, type, severity, description, confidence, image_url, video_url, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'UNACKNOWLEDGED')`
      )
      .run(
        cameraId,
        cameraLabel,
        body.type,
        toSeverity(body.severity),
        description,
        confidence,
        body.image_url ?? null,
        body.video_url ?? null
      ).lastInsertRowid;

    return NextResponse.json({ success: true, id, cameraId });
  } catch (error) {
    console.error("[API/alerts] DB write failed:", error);
    return NextResponse.json(
      { success: false, error: "Database write failed" },
      { status: 500 }
    );
  }
}
