/**
 * Server-side proxy for Axiom analytics ingest.
 *
 * The client POSTs an array of event objects here. This endpoint forwards
 * them to the Axiom ingest API using the secret token, so the token is
 * never exposed in the client bundle.
 *
 * Before forwarding, each event is enriched with geo data from
 * Cloudflare's `cf` request properties (country, region, city, etc.)
 * — available for free on every Worker request.
 *
 * Opt out of prerendering — this must run at request time on the Worker.
 */
export const prerender = false;

import type { APIRoute } from "astro";
import { AXIOM_TOKEN, AXIOM_DATASET } from "astro:env/server";

/** Subset of Cloudflare's IncomingRequestCfProperties we care about. */
interface CfGeo {
  country?: string;
  region?: string;
  regionCode?: string;
  city?: string;
  postalCode?: string;
  latitude?: string;
  longitude?: string;
  timezone?: string;
  continent?: string;
}

export const POST: APIRoute = async ({ request }) => {
  // Reject oversized payloads (analytics events shouldn't be large)
  const contentLength = request.headers.get("content-length");
  if (contentLength && parseInt(contentLength, 10) > 64_000) {
    return new Response("Payload too large", { status: 413 });
  }

  if (!AXIOM_TOKEN || !AXIOM_DATASET) {
    // Fail silently in production if secrets aren't configured —
    // the site should still work without analytics.
    return new Response(null, { status: 204 });
  }

  let events: Record<string, unknown>[];
  try {
    const body = await request.json();
    const raw = Array.isArray(body) ? body : [body];
    events = raw.filter(
      (e): e is Record<string, unknown> => typeof e === "object" && e !== null,
    );
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  if (events.length === 0) {
    return new Response(null, { status: 204 });
  }

  // Extract geo data from Cloudflare's cf object (attached to every
  // Worker request). This is a no-cost enrichment — no API calls needed.
  const cf = (request as unknown as { cf?: CfGeo }).cf;
  const geo = cf
    ? {
        geo_country: cf.country ?? null,
        geo_region: cf.region ?? null,
        geo_regionCode: cf.regionCode ?? null,
        geo_city: cf.city ?? null,
        geo_postalCode: cf.postalCode ?? null,
        geo_latitude: cf.latitude ?? null,
        geo_longitude: cf.longitude ?? null,
        geo_timezone: cf.timezone ?? null,
        geo_continent: cf.continent ?? null,
      }
    : {};

  // Stamp geo onto every event
  const enriched = events.map((event) => ({ ...event, ...geo }));

  // Forward to Axiom ingest API
  const axiomResponse = await fetch(
    `https://api.axiom.co/v1/datasets/${encodeURIComponent(AXIOM_DATASET)}/ingest`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${AXIOM_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(enriched),
    },
  );

  if (!axiomResponse.ok) {
    console.error(
      `[ingest] Axiom returned ${axiomResponse.status}: ${await axiomResponse.text()}`,
    );
    return new Response("Ingest failed", { status: 502 });
  }

  return new Response(null, { status: 204 });
};
