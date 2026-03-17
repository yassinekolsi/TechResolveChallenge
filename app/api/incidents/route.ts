import { NextRequest, NextResponse } from "next/server";
import { getLiveIncidents, getAllIncidents, updateIncidentStatus, purgeAllIncidents } from "@/lib/incidents";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const all = req.nextUrl.searchParams.get("all") === "true";
    const incidents = all ? await getAllIncidents() : await getLiveIncidents();
    return NextResponse.json(incidents, { status: 200 });
  } catch (error) {
    console.error("[API/incidents] GET failed:", error);
    return NextResponse.json([], { status: 200 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body as { id: string; status: string };
    if (!id || !status) {
      return NextResponse.json({ error: "id and status required" }, { status: 400 });
    }
    const updated = await updateIncidentStatus(id, status);
    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("[API/incidents] PATCH failed:", error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const count = await purgeAllIncidents();
    return NextResponse.json({ deleted: count }, { status: 200 });
  } catch (error) {
    console.error("[API/incidents] DELETE failed:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
