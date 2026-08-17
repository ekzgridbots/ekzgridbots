import { NextResponse } from "next/server";
import { listBuilds } from "@/lib/store";

export async function GET() {
  const builds = await listBuilds();
  return NextResponse.json({ builds });
}
