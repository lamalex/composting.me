/**
 * Client-side analytics — events are sent to our server-side proxy
 * at /api/ingest, which forwards them to Axiom. The Axiom token
 * never leaves the server.
 *
 * Tracks:
 * - Page views (with referrer, UTM params, viewport size)
 * - Section visibility (which sections do visitors actually read?)
 * - Scroll depth (max percentage of page scrolled)
 * - Outbound link clicks (which resources do people follow?)
 * - State checker usage (which states/provinces are people searching?)
 * - FAQ interactions (which questions do people open?)
 * - CTA button clicks
 * - Session engagement (total time + max scroll on unload)
 *
 * Events are batched in memory and flushed on page unload.
 * Geo data (country, city, etc.) is added server-side from Cloudflare.
 */

// ---- Event buffer & flush ----

let buffer: Record<string, unknown>[] = [];
let flushInFlight = false;

/**
 * Send buffered events to the proxy endpoint.
 * Uses `navigator.sendBeacon` when available (works on page unload),
 * falls back to fetch with keepalive.
 */
function flush() {
  if (buffer.length === 0 || flushInFlight) return;

  const events = buffer;
  buffer = [];
  flushInFlight = true;

  const payload = JSON.stringify(events);

  // sendBeacon is the most reliable way to send data during unload.
  // It's fire-and-forget and doesn't block navigation.
  if (navigator.sendBeacon) {
    navigator.sendBeacon(
      "/api/ingest",
      new Blob([payload], { type: "application/json" }),
    );
    flushInFlight = false;
    return;
  }

  // Fallback: fetch with keepalive (allows request to outlive the page)
  fetch("/api/ingest", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  })
    .catch(() => {
      // Analytics should never break the site
    })
    .finally(() => {
      flushInFlight = false;
    });
}

// ---- Session context ----

interface SessionContext {
  sessionId: string;
  pageUrl: string;
  referrer: string;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  screenWidth: number;
  screenHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  userAgent: string;
  timestamp: string;
}

function generateSessionId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getSessionContext(): SessionContext {
  const params = new URLSearchParams(window.location.search);
  return {
    sessionId: generateSessionId(),
    pageUrl: window.location.href,
    referrer: document.referrer || "(direct)",
    utmSource: params.get("utm_source"),
    utmMedium: params.get("utm_medium"),
    utmCampaign: params.get("utm_campaign"),
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    userAgent: navigator.userAgent,
    timestamp: new Date().toISOString(),
  };
}

let session: SessionContext;

function track(event: string, properties: Record<string, unknown> = {}) {
  buffer.push({
    _event: event,
    ...session,
    ...properties,
    _time: new Date().toISOString(),
  });
}

// ---- Scroll depth tracking ----

let maxScrollPercent = 0;

function trackScrollDepth() {
  const update = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 0) return;
    const percent = Math.round((scrollTop / docHeight) * 100);
    if (percent > maxScrollPercent) {
      maxScrollPercent = percent;
    }
  };

  // Use passive listener + rAF to avoid jank
  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          update();
          ticking = false;
        });
      }
    },
    { passive: true },
  );

  // Capture initial scroll position (e.g. anchor links, back button)
  update();
}

// ---- Engagement / session end ----

let engagementFired = false;

function fireEngagement() {
  if (engagementFired) return;
  engagementFired = true;

  track("engagement", {
    engagementTimeSec: Math.round(performance.now() / 1000),
    maxScrollPercent,
  });
}

// ---- Event trackers ----

function trackPageView() {
  track("page_view");
}

function trackSectionVisibility() {
  const sections = document.querySelectorAll("section[id]");
  if (!sections.length) return;

  const seen = new Set<string>();

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = entry.target.id;
        if (entry.isIntersecting && !seen.has(id)) {
          seen.add(id);
          track("section_view", {
            sectionId: id,
            sectionHeading:
              entry.target.querySelector("h2")?.textContent?.trim() || id,
            timeOnPage: Math.round(performance.now() / 1000),
          });
        }
      }
    },
    {
      // Trigger when at least 30% of the section is visible
      threshold: 0.3,
    },
  );

  sections.forEach((section) => observer.observe(section));
}

function trackOutboundClicks() {
  document.addEventListener("click", (e) => {
    const link = (e.target as HTMLElement).closest(
      "a[href]",
    ) as HTMLAnchorElement | null;
    if (!link) return;

    const href = link.href;
    // Only track external links
    if (link.hostname === window.location.hostname) return;

    track("outbound_click", {
      url: href,
      linkText: link.textContent?.trim().slice(0, 100) || "",
      timeOnPage: Math.round(performance.now() / 1000),
    });
  });
}

function trackStateChecker() {
  const select = document.getElementById(
    "state-select",
  ) as HTMLSelectElement | null;
  if (!select) return;

  select.addEventListener("change", () => {
    const value = select.value;
    if (!value) return;

    const [country, abbreviation] = value.split("-");
    const label =
      select.options[select.selectedIndex]?.textContent?.trim() || value;

    track("state_check", {
      country,
      abbreviation,
      locationName: label,
      timeOnPage: Math.round(performance.now() / 1000),
    });
  });
}

function trackFAQInteractions() {
  document.querySelectorAll("details.faq-item").forEach((details) => {
    details.addEventListener("toggle", () => {
      if ((details as HTMLDetailsElement).open) {
        const question =
          details.querySelector("summary span")?.textContent?.trim() || "";
        track("faq_open", {
          question: question.slice(0, 200),
          faqId: details.id || "",
          timeOnPage: Math.round(performance.now() / 1000),
        });
      }
    });
  });
}

function trackCTAClicks() {
  document.querySelectorAll(".btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const anchor = btn as HTMLAnchorElement;
      track("cta_click", {
        ctaText: anchor.textContent?.trim() || "",
        ctaHref: anchor.href || anchor.getAttribute("href") || "",
        timeOnPage: Math.round(performance.now() / 1000),
      });
    });
  });
}

function trackAdvocacyClicks() {
  // Track clicks on advocacy links in the Take Action section
  // and in the result cards from the Availability checker.
  // Uses event delegation since result cards are rendered dynamically.
  document.addEventListener("click", (e) => {
    const link = (e.target as HTMLElement).closest("a[href]") as HTMLAnchorElement | null;
    if (!link) return;

    const inTakeAction = link.closest("#take-action");
    const inResultAdvocacy = link.closest(".result-advocacy");
    if (!inTakeAction && !inResultAdvocacy) return;

    // Don't double-count internal anchor links (already tracked as cta_click)
    if (link.hostname === window.location.hostname) return;

    track("advocacy_click", {
      url: link.href,
      linkText: link.textContent?.trim().slice(0, 100) || "",
      section: inTakeAction ? "take-action" : "availability-result",
      timeOnPage: Math.round(performance.now() / 1000),
    });
  });
}

function setupFlush() {
  // Flush on page hide (covers tab close, navigation, mobile backgrounding)
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      fireEngagement();
      flush();
    }
  });

  // Belt and suspenders: also flush on beforeunload
  window.addEventListener("beforeunload", () => {
    fireEngagement();
    flush();
  });
}

// ---- Init ----

export function initAnalytics() {
  try {
    session = getSessionContext();

    trackPageView();
    trackSectionVisibility();
    trackScrollDepth();
    trackOutboundClicks();
    trackStateChecker();
    trackFAQInteractions();
    trackCTAClicks();
    trackAdvocacyClicks();
    setupFlush();
  } catch (err) {
    // Analytics should never break the site
    console.debug("[analytics] Failed to initialize:", err);
  }
}
