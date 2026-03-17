import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AlertPayload = {
  type?: string;
  location?: string;
  confidence?: number;
  timestamp?: string;
  deviceId?: string;
  severity?: "CRITICAL" | "WARNING";
  description?: string;
};

function normalizeKey(input?: string): string {
  if (!input) return "";
  return input.trim().toLowerCase().replace(/\s+/g, "-");
}

async function resolveOrCreateDeviceId(payload: AlertPayload): Promise<string | null> {
  const configuredDeviceId = process.env.DEFAULT_DEVICE_ID?.trim();
  const requestedDeviceId = payload.deviceId?.trim();

  // 1) Strict ID lookup first when caller passes a DB id.
  if (requestedDeviceId) {
    try {
      const exact = await prisma.device.findUnique({ where: { id: requestedDeviceId } });
      if (exact) {
        console.log("[API/alerts] Resolved device by exact ID:", exact.id);
        return exact.id;
      }
    } catch {
      // Non-UUID values are expected from edge devices; we'll resolve by metadata below.
    }
  }

  // 2) Resolve camera labels against ip_address metadata.
  const keyCandidates = [requestedDeviceId, payload.location]
    .map(normalizeKey)
    .filter(Boolean);

  if (keyCandidates.length > 0) {
    const byMetadata = await prisma.device.findFirst({
      where: {
        OR: keyCandidates.map((key) => ({
          ip_address: { contains: key, mode: "insensitive" },
        })),
      },
      orderBy: { id: "asc" },
    });
    if (byMetadata) {
      console.log("[API/alerts] Resolved device by ip_address metadata:", byMetadata.id);
      return byMetadata.id;
    }
  }

  // 3) If payload has no usable camera identifier, fallback to configured device.
  if (configuredDeviceId) {
    try {
      const configured = await prisma.device.findUnique({ where: { id: configuredDeviceId } });
      if (configured) {
        console.log("[API/alerts] Using DEFAULT_DEVICE_ID:", configured.id);
        return configured.id;
      }
    } catch {
      // Ignore malformed env value and keep resolving.
    }
  }

  // 4) Bootstrap a synthetic device so alerts never fail with FK errors.
  const locationName =
    payload.location?.trim() || requestedDeviceId || "Auto Registered Camera";
  const syntheticIp = `camera://${normalizeKey(requestedDeviceId || payload.location || "unknown")}`;

  console.log("[API/alerts] Creating synthetic device for:", locationName, syntheticIp);

  let location = await prisma.location.findFirst({ where: { name: locationName } });
  if (!location) {
    location = await prisma.location.create({
      data: {
        name: locationName,
        zone_type: "INDOOR",
      },
    });
  }

  const existingSynthetic = await prisma.device.findFirst({
    where: {
      location_id: location.id,
      ip_address: syntheticIp,
    },
  });

  if (existingSynthetic) return existingSynthetic.id;

  const createdDevice = await prisma.device.create({
    data: {
      location_id: location.id,
      ip_address: syntheticIp,
      is_active: true,
    },
  });

  console.log("[API/alerts] Created synthetic device:", createdDevice.id);
  return createdDevice.id;
}

function toSeverity(input?: string): "CRITICAL" | "WARNING" {
  if (input === "CRITICAL" || input === "WARNING") {
    return input;
  }
  return "CRITICAL";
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

    const deviceId = await resolveOrCreateDeviceId(body);
    if (!deviceId) {
      return NextResponse.json(
        { success: false, error: "Unable to resolve or create device for alert payload." },
        { status: 400 }
      );
    }

    const confidencePct =
      typeof body.confidence === "number"
        ? Math.max(0, Math.min(100, Math.round(body.confidence * 100)))
        : null;

    const description =
      body.description ??
      [
        `${body.type} detected`,
        body.location ? `location=${body.location}` : null,
        confidencePct !== null ? `confidence=${confidencePct}%` : null,
        body.timestamp ? `timestamp=${body.timestamp}` : null,
      ]
        .filter(Boolean)
        .join(" | ");

    const incident = await prisma.incident.create({
      data: {
        device_id: deviceId,
        type: body.type,
        severity: toSeverity(body.severity),
        description,
        status: "UNACKNOWLEDGED",
      },
    });

    return NextResponse.json({ success: true, id: incident.id, deviceId });
  } catch (error) {
    console.error("Database write failed:", error);
    return NextResponse.json(
      { success: false, error: "Database write failed" },
      { status: 500 }
    );
  }
}
