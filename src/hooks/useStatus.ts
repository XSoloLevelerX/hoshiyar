"use client";

import { useEffect, useState } from "react";
import { z } from "zod";

const StatusSchema = z.object({ stt: z.boolean(), llm: z.boolean(), tts: z.boolean() });
export type ServiceStatus = z.infer<typeof StatusSchema>;

export const NO_SERVICES: ServiceStatus = { stt: false, llm: false, tts: false };

/** Which optional services the server has keys for. Any failure means "none": offline mode. */
export function useStatus(): ServiceStatus {
  const [status, setStatus] = useState<ServiceStatus>(NO_SERVICES);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((json: unknown) => {
        const parsed = StatusSchema.safeParse(json);
        if (!cancelled && parsed.success) setStatus(parsed.data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);
  return status;
}

export function useOnline(): boolean {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return online;
}
