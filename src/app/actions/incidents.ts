"use server";

import { prisma } from "@/lib/prisma";

/**
 * Fetch all incidents with status "UNACKNOWLEDGED".
 * Used by the live alerts dashboard — polled every 3 seconds.
 */
export async function getLiveAlerts() {
  const alerts = await prisma.incident.findMany({
    where: { status: "UNACKNOWLEDGED" },
    include: {
      device: {
        include: {
          location: true,
        },
      },
    },
    orderBy: { created_at: "desc" },
  });
  return alerts;
}

/**
 * Fetch all incidents with status "RESOLVED".
 * Used by the incident history view.
 */
export async function getIncidentHistory() {
  const incidents = await prisma.incident.findMany({
    where: { status: "RESOLVED" },
    include: {
      device: {
        include: {
          location: true,
        },
      },
    },
    orderBy: { resolved_at: "desc" },
  });
  return incidents;
}

/**
 * Mark an incident as resolved.
 * Called when a security guard clicks the "Resolve" button.
 */
export async function resolveIncident(id: string) {
  const updated = await prisma.incident.update({
    where: { id },
    data: {
      status: "RESOLVED",
      resolved_at: new Date(),
    },
  });
  return updated;
}
