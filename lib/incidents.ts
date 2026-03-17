import { db } from "@/lib/db";

export type IncidentRow = {
  id: string;
  camera_id: string;
  camera_label: string;
  type: string;
  severity: string;
  description: string;
  confidence: number;
  image_url: string | null;
  video_url: string | null;
  status: string;
  created_at: string;
  resolved_at: string | null;
};

export function getLiveIncidents(): IncidentRow[] {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const rows = db
    .prepare(
      `SELECT * FROM incidents
       WHERE created_at > ?
       ORDER BY created_at DESC
       LIMIT 100`
    )
    .all(oneHourAgo) as IncidentRow[];
  return rows;
}

export function getAllIncidents(): IncidentRow[] {
  return db
    .prepare(`SELECT * FROM incidents ORDER BY created_at DESC LIMIT 500`)
    .all() as IncidentRow[];
}

export function updateIncidentStatus(id: string, status: string): IncidentRow {
  const actionedStatuses = ["RESOLVED", "CONFIRMED", "DISMISSED"];
  const resolvedAt = actionedStatuses.includes(status) ? new Date().toISOString() : null;

  if (resolvedAt) {
    db.prepare(
      `UPDATE incidents SET status = ?, resolved_at = ? WHERE id = ?`
    ).run(status, resolvedAt, id);
  } else {
    db.prepare(`UPDATE incidents SET status = ? WHERE id = ?`).run(status, id);
  }

  const updated = db
    .prepare(`SELECT * FROM incidents WHERE id = ?`)
    .get(id) as IncidentRow;

  if (!updated) throw new Error(`Incident ${id} not found`);
  return updated;
}

export function purgeAllIncidents(): number {
  const result = db.prepare(`DELETE FROM incidents`).run();
  return result.changes;
}
