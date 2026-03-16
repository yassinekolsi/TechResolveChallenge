import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // Ensure this matches your prisma path

export async function POST(req: Request) {
  try {
    const data = await req.json();
    
    // 1. Save to Database
    const incident = await prisma.incident.create({
      data: {
        type: data.type,
        location: data.location,
        confidence: data.confidence,
        status: 'PENDING',
      },
    });

    console.log("New incident logged:", incident.id);
    return NextResponse.json({ success: true, id: incident.id });
  } catch (error) {
    console.error("Database Write Failed:", error);
    return NextResponse.json({ success: false, error: 'Database Write Failed' }, { status: 500 });
  }
}
