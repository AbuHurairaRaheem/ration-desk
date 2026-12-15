import { NextResponse } from "next/server";
import { loadDeskData, saveDeskData } from "@/lib/db";
import type { DeskData } from "@/lib/ration-desk";

export async function GET() {
  try {
    const data = await loadDeskData();
    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as DeskData;
    await saveDeskData(body);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
