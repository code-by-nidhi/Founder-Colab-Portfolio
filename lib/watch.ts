"use client";

import { useCallback, useEffect, useState } from "react";

// What a visitor has read and saved, kept in their own browser (nothing is sent anywhere).
const STORAGE_KEY = "gg-watch-v1";

export type WatchState = {
  /** Reading progress per episode, 0 to 1, keyed by `episodeKey`. */
  progress: Record<string, number>;
  /** Slugs of series added to "My List". */
  list: string[];
  /** Slugs of series the visitor liked. */
  liked: string[];
};

const EMPTY: WatchState = { progress: {}, list: [], liked: [] };

export const episodeKey = (slug: string, index: number) => `${slug}:${index}`;

function read(): WatchState {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") };
  } catch {
    return EMPTY;
  }
}

/** The saved state, plus a function to change it. Empty until mounted, so server and client render alike. */
export function useWatch() {
  const [state, setState] = useState<WatchState>(EMPTY);

  useEffect(() => {
    setState(read());
  }, []);

  const update = useCallback((change: (s: WatchState) => WatchState) => {
    setState((prev) => {
      const next = change(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* private mode or full storage: keep it for this visit only */
      }
      return next;
    });
  }, []);

  return [state, update] as const;
}

export const toggleIn = (items: string[], item: string) =>
  items.includes(item) ? items.filter((x) => x !== item) : [...items, item];
