import { assertNever, type SourceKind } from "./types";

const GBP_HOSTS = [
  "google.com",
  "www.google.com",
  "maps.google.com",
  "maps.app.goo.gl",
  "goo.gl",
  "g.page",
  "business.google.com",
  "www.google.com",
];

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("A website or Google Business Profile URL is required.");
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withProtocol);
  } catch {
    throw new Error("That does not look like a valid URL.");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http(s) URLs are supported.");
  }

  return parsed.toString();
}

export function classifySource(url: string): SourceKind {
  const host = new URL(url).hostname.toLowerCase();
  const path = new URL(url).pathname.toLowerCase();

  const isGoogleHost = GBP_HOSTS.some(
    (candidate) => host === candidate || host.endsWith(`.${candidate}`),
  );

  if (!isGoogleHost) {
    return "website";
  }

  const looksLikeMaps =
    host.includes("maps") ||
    path.includes("/maps") ||
    path.includes("/place") ||
    host === "g.page" ||
    host === "business.google.com" ||
    host.endsWith("goo.gl");

  return looksLikeMaps ? "google_business_profile" : "website";
}

export function sourceLabel(kind: SourceKind): string {
  switch (kind) {
    case "website":
      return "Website";
    case "google_business_profile":
      return "Google Business Profile";
    default:
      return assertNever(kind, "source kind");
  }
}

export function placeNameFromGbpUrl(url: string): string | null {
  const parsed = new URL(url);
  const placeMatch = parsed.pathname.match(/\/place\/([^/]+)/i);
  if (!placeMatch?.[1]) {
    return null;
  }

  return decodeURIComponent(placeMatch[1].replace(/\+/g, " ")).trim() || null;
}
