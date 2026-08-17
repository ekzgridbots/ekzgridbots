import { placeNameFromGbpUrl } from "./source";

export interface PlaceHint {
  name: string | null;
  address: string | null;
  phone: string | null;
  website: string | null;
}

export async function lookupGooglePlace(url: string): Promise<PlaceHint | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const name = placeNameFromGbpUrl(url);
  if (!key || !name) {
    return name ? { name, address: null, phone: null, website: null } : null;
  }

  const endpoint = new URL("https://maps.googleapis.com/maps/api/place/findplacefromtext/json");
  endpoint.searchParams.set("input", name);
  endpoint.searchParams.set("inputtype", "textquery");
  endpoint.searchParams.set("fields", "name,formatted_address,formatted_phone_number,website");
  endpoint.searchParams.set("key", key);

  const response = await fetch(endpoint);
  if (!response.ok) {
    return { name, address: null, phone: null, website: null };
  }

  const json = (await response.json()) as {
    candidates?: Array<{
      name?: string;
      formatted_address?: string;
      formatted_phone_number?: string;
      website?: string;
    }>;
  };
  const place = json.candidates?.[0];
  if (!place) {
    return { name, address: null, phone: null, website: null };
  }

  return {
    name: place.name ?? name,
    address: place.formatted_address ?? null,
    phone: place.formatted_phone_number ?? null,
    website: place.website ?? null,
  };
}
