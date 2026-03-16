"use server";

import { prisma } from "@/lib/prisma";

export async function getLiveIncidents() {
  try {
    const incidents = await prisma.incident.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return incidents;
  } catch (error) {
    console.error("Failed to fetch incidents:", error);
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
