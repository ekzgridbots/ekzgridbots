import { NextResponse } from "next/server";
import { handleRetellWebhook, verifyRetellSignature } from "@/lib/webhook";
import type { RetellCallPayload } from "@/lib/types";

export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-retell-signature");
  if (!verifyRetellSignature(raw, signature)) {
    return NextResponse.json({ error: "Invalid Retell signature" }, { status: 401 });
  }

  let payload: RetellCallPayload;
  try {
    payload = JSON.parse(raw) as RetellCallPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const event = payload.event ?? "";
  if (event && !/call_analyzed|call_ended/i.test(event)) {
    return NextResponse.json({ ok: true, ignored: event });
  }

  const lead = await handleRetellWebhook(payload);
  return NextResponse.json({ ok: true, lead });
}
