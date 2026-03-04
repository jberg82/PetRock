import type { FilteredContentPack } from "@/types/content";

const CONTENT_CACHE_KEY = "petrock_content_cache";

interface CachedContent {
  version: string;
  updatedAt: string;
  data: FilteredContentPack;
  fetchedAt: number;
}

/** Fetch content from API, using localStorage cache if version matches. */
export async function fetchContent(): Promise<FilteredContentPack> {
  const cached = loadCachedContent();

  try {
    const res = await fetch("/api/content");
    if (!res.ok) throw new Error(`Content fetch failed: ${res.status}`);
    const fresh: FilteredContentPack = await res.json();

    // Cache the new content
    const toCache: CachedContent = {
      version: fresh.version,
      updatedAt: fresh.contentUpdatedAt,
      data: fresh,
      fetchedAt: Date.now(),
    };
    try {
      localStorage.setItem(CONTENT_CACHE_KEY, JSON.stringify(toCache));
    } catch {
      // localStorage full or unavailable — continue without caching
    }

    return fresh;
  } catch (err) {
    // If fetch fails but we have a cache, use it
    if (cached) {
      console.warn("Content fetch failed, using cached version:", err);
      return cached.data;
    }
    throw err;
  }
}

function loadCachedContent(): CachedContent | null {
  try {
    const raw = localStorage.getItem(CONTENT_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CachedContent;
  } catch {
    return null;
  }
}

/** Check if content needs refresh (stale after 5 minutes). */
export function isContentStale(): boolean {
  try {
    const raw = localStorage.getItem(CONTENT_CACHE_KEY);
    if (!raw) return true;
    const cached = JSON.parse(raw) as CachedContent;
    return Date.now() - cached.fetchedAt > 5 * 60 * 1000;
  } catch {
    return true;
  }
}
