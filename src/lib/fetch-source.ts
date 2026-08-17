import { classifySource, normalizeUrl } from "./source";

export interface FetchedPage {
  url: string;
  html: string;
  title: string | null;
  status: number;
}

export async function fetchSourcePage(rawUrl: string): Promise<FetchedPage> {
  const url = normalizeUrl(rawUrl);
  const kind = classifySource(url);

  const response = await fetch(url, {
    redirect: "follow",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; EKZGridReceptionist/0.1; +https://github.com/ekzgridbots/ekzgridbots)",
      Accept: "text/html,application/xhtml+xml",
    },
  });

  const html = await response.text();
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? null;

  if (!response.ok && html.length < 200) {
    throw new Error(
      kind === "google_business_profile"
        ? "Could not read that Google Business Profile. Paste the public Maps URL or the business website."
        : `Could not fetch ${url} (${response.status}).`,
    );
  }

  return { url: response.url || url, html, title, status: response.status };
}
