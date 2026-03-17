import { readFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";

export type IncidentRow = {
  id: string;
  device_id: string;
  device_label?: string | null;
  type: string;
  severity: string;
  description: string;
  status: string;
  created_at: string;
  image_url?: string | null;
};

async function fetchIncidentsFromNeon(): Promise<IncidentRow[]> {
  const neonUrl = process.env.NEON_DATA_API_URL;
  if (!neonUrl) {
    return [];
  }

  try {
    const url = `${neonUrl.replace(/\/$/, "")}/incident?select=*&order=created_at.desc&limit=50`;
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("Neon REST fetch failed:", response.status, response.statusText);
      return [];
    }

    const data = (await response.json()) as IncidentRow[];
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Failed to fetch incidents from Neon REST:", error);
    return [];
  }
}

async function fetchIncidentsFromLiveFile(): Promise<IncidentRow[]> {
  try {
    const filePath = path.join(process.cwd(), "public", "incidents", "live_detections.json");
    const content = await readFile(filePath, "utf-8");
    const data = JSON.parse(content) as IncidentRow[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function getLiveIncidents() {
  // Only return incidents from the last hour — no stale data
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

  // 1) Primary: Prisma / Neon DB
  try {
    const incidents = await prisma.incident.findMany({
      where: {
        created_at: { gte: oneHourAgo },
      },
      include: {
        device: {
          select: {
            ip_address: true,
            location: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: { created_at: "desc" },
      take: 50,
    });

    console.log("[INCIDENTS] Prisma returned", incidents.length, "incidents (last 1h)");
    return incidents.map((incident) => ({
      ...incident,
      device_label: incident.device?.location?.name ?? incident.device?.ip_address ?? null,
    }));
  } catch (error) {
    console.error("[INCIDENTS] Prisma query FAILED:", error);
  }

  // 2) Fallback: local live_detections.json written by Python backend
  try {
    const liveFileIncidents = await fetchIncidentsFromLiveFile();
    if (liveFileIncidents.length > 0) {
      console.log("[INCIDENTS] Live file returned", liveFileIncidents.length, "incidents");
      return liveFileIncidents;
    }
    console.warn("[INCIDENTS] Live file returned 0 incidents — trying Neon REST fallback");
  } catch (error) {
    console.error("[INCIDENTS] Live file read FAILED:", error);
  }

  // 3) Last resort: Neon REST API
  try {
    const neonIncidents = await fetchIncidentsFromNeon();
    console.log("[INCIDENTS] Neon REST returned", neonIncidents.length, "incidents");
    return neonIncidents;
  } catch (error) {
    console.error("[INCIDENTS] Neon REST FAILED:", error);
    return [];
  }
}

export async function updateIncidentStatus(id: string, status: string) {
  try {
    const incident = await prisma.incident.update({
      where: { id },
      data: { status },
    });
    return incident;
  } catch (error) {
    console.error("Failed to update incident:", error);
    throw error;
  }
}

export async function purgeAllIncidents(): Promise<number> {
  const result = await prisma.incident.deleteMany();
  console.log(`[INCIDENTS] Purged ${result.count} incidents from DB`);
  return result.count;
}
