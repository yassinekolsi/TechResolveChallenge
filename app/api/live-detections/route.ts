import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PYTHON_BACKEND = process.env.PYTHON_BACKEND_URL ?? "http://localhost:5001";

export async function GET() {
  try {
    const res = await fetch(`${PYTHON_BACKEND}/latest_detection`, {
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return NextResponse.json({});
    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    // Backend not running — return empty (no live detections)
    return NextResponse.json({});
  }
}
