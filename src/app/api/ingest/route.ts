import { NextResponse } from "next/server";
import { z } from "zod";
import { ingestBusinessUrl } from "@/lib/ingest";

const bodySchema = z.object({
  url: z.string().min(4),
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Send { url } with a website or Google Business Profile." }, { status: 400 });
  }

  try {
    const build = await ingestBusinessUrl(parsed.data.url);
    return NextResponse.json({ build });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Ingest failed" },
      { status: 422 },
    );
  }
}
