"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_SETTINGS,
  MAX_HISTORY,
  loadHistory,
  loadSettings,
  saveHistory,
  saveSettings,
  type HistoryItem,
  type Settings,
} from "@/lib/storage";

/** Settings live in localStorage. `ready` is false until the first client read (avoids hydration mismatch). */
export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSettings(loadSettings());
    setReady(true);
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  return { settings, ready, update };
}

export function useHistory() {
  const [items, setItems] = useState<HistoryItem[]>([]);

  useEffect(() => setItems(loadHistory()), []);

  const add = useCallback((item: HistoryItem) => {
    setItems((prev) => {
      const next = [item, ...prev].slice(0, MAX_HISTORY);
      saveHistory(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    saveHistory([]);
    setItems([]);
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveHistory(next);
      return next;
    });
  }, []);

  return { items, add, remove, clear };
}
