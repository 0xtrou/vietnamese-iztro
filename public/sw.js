/// <reference lib="webworker" />
/**
 * Service Worker for Story
 *
 * Privacy-safe, dependency-free. Caches ONLY the offline shell and public
 * icons. Never caches personal chart data, API responses, auth requests,
 * SSE streams, or PDF/report outputs.
 */

const CACHE_NAME = "story-shell-v1";

/** App sống dưới https://opensource.solo.engineer/story (scope của SW là /story/). */
const BASE = "/story";

/** Static assets safe to pre-cache (offline shell + harmless icons). */
const SHELL_ASSETS = [
  `${BASE}/offline.html`,
  `${BASE}/favicon.ico`,
  `${BASE}/favicon-32.png`,
  `${BASE}/logo.svg`,
];

/** Routes that must ALWAYS bypass the cache (network-only). */
const NETWORK_ONLY_PATTERNS = [
  /^\/story\/api\//,     // LLM, knowledge, interpret endpoints
  /^\/story\/auth\//,    // auth routes
  /^\/story\/(dashboard\/)?(chart|tai-khoan)(\/|$)/, // Private chart + account pages (birth data)
  /^\/story\/(mcp|oauth)(\/|$)/, // MCP + OAuth
];

/** File extensions / paths that are private outputs — never cache. */
const PRIVATE_PATH_PATTERNS = [
  /\/pdf/i,
  /\/report/i,
];

// ---------------------------------------------------------------------------
// Install — pre-cache the offline shell
// ---------------------------------------------------------------------------
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

// ---------------------------------------------------------------------------
// Activate — clean old caches
// ---------------------------------------------------------------------------
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// ---------------------------------------------------------------------------
// Fetch — network-first for navigation, pass-through for everything private
// ---------------------------------------------------------------------------
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Only handle same-origin requests
  if (url.origin !== self.location.origin) return;

  // --- Never intercept: Authorization header ---
  if (request.headers.get("Authorization")) return;

  // --- Never intercept: SSE / streaming ---
  if (request.headers.get("Accept")?.includes("text/event-stream")) return;

  // --- Never intercept: network-only routes ---
  if (NETWORK_ONLY_PATTERNS.some((p) => p.test(url.pathname))) return;

  // --- Never intercept: private output paths ---
  if (PRIVATE_PATH_PATTERNS.some((p) => p.test(url.pathname))) return;

  // --- Navigation requests: network-first, fall back to offline.html ---
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() => caches.match(`${BASE}/offline.html`))
    );
    return;
  }

  // --- Static shell assets: cache-first ---
  if (SHELL_ASSETS.includes(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        });
      })
    );
    return;
  }

  // --- Everything else: network-only (no caching) ---
  // Deliberately do not cache Supabase, chart data, LLM, or any other route.
});
