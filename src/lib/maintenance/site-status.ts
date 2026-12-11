export type SiteStatusResponse = {
  maintenance: boolean;
  runtimeState?: string;
  siteName?: string;
  updatedAt?: string;
};

const SITE_STATUS_ENDPOINT =
  "https://dev-console-center.vercel.app/api/public/site-status";
const REQUEST_TIMEOUT_MS = 1500;
const CACHE_TTL_MS = 12_000;
const MAX_CACHE_ENTRIES = 100;

const FAIL_OPEN_STATUS: SiteStatusResponse = {
  maintenance: false,
};

type CacheEntry = {
  data: SiteStatusResponse;
  expiresAt: number;
};

const statusCache = new Map<string, CacheEntry>();
const inflightRequests = new Map<string, Promise<SiteStatusResponse>>();

export function normalizeHostname(
  hostHeader: string | null | undefined,
  fallbackHostname?: string
): string {
  const raw = (hostHeader || fallbackHostname || "").split(",")[0]?.trim() ?? "";
  if (!raw) {
    return "";
  }

  // Strip port (handles IPv4/domain:port and [IPv6]:port)
  if (raw.startsWith("[")) {
    const closingIndex = raw.indexOf("]");
    if (closingIndex !== -1) {
      return raw.slice(1, closingIndex).toLowerCase();
    }
  }

  const colonIndex = raw.indexOf(":");
  const hostname = colonIndex !== -1 ? raw.slice(0, colonIndex) : raw;
  return hostname.trim().toLowerCase();
}

function pruneCacheIfNeeded(now: number) {
  if (statusCache.size < MAX_CACHE_ENTRIES) {
    return;
  }

  for (const [key, entry] of statusCache) {
    if (entry.expiresAt <= now) {
      statusCache.delete(key);
    }
  }

  if (statusCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = statusCache.keys().next().value;
    if (oldestKey) {
      statusCache.delete(oldestKey);
    }
  }
}

async function fetchSiteStatusFromRemote(
  hostname: string
): Promise<SiteStatusResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const url = `${SITE_STATUS_ENDPOINT}?domain=${encodeURIComponent(hostname)}`;
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      return FAIL_OPEN_STATUS;
    }

    const payload: unknown = await response.json();
    if (!payload || typeof payload !== "object") {
      return FAIL_OPEN_STATUS;
    }

    const record = payload as Record<string, unknown>;
    return {
      maintenance: record.maintenance === true,
      runtimeState:
        typeof record.runtimeState === "string"
          ? record.runtimeState
          : undefined,
      siteName:
        typeof record.siteName === "string" ? record.siteName : undefined,
      updatedAt:
        typeof record.updatedAt === "string" ? record.updatedAt : undefined,
    };
  } catch {
    // Fail-open on network error, timeout, or invalid response
    return FAIL_OPEN_STATUS;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function getSiteStatus(
  hostname: string
): Promise<SiteStatusResponse> {
  const normalized = normalizeHostname(hostname);
  if (!normalized) {
    return FAIL_OPEN_STATUS;
  }

  const now = Date.now();
  const cached = statusCache.get(normalized);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const existingRequest = inflightRequests.get(normalized);
  if (existingRequest) {
    return existingRequest;
  }

  const requestPromise = fetchSiteStatusFromRemote(normalized)
    .then((data) => {
      const completedAt = Date.now();
      pruneCacheIfNeeded(completedAt);
      statusCache.set(normalized, {
        data,
        expiresAt: completedAt + CACHE_TTL_MS,
      });
      return data;
    })
    .finally(() => {
      inflightRequests.delete(normalized);
    });

  inflightRequests.set(normalized, requestPromise);
  return requestPromise;
}
