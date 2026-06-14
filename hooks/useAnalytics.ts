"use client";

import { useCallback, useRef } from "react";
import { useAppStore } from "@/lib/store";

type AnalyticsEvent =
  | "session_start"
  | "session_end"
  | "camera_start"
  | "camera_stop"
  | "sign_recognized"
  | "language_changed"
  | "speech_toggled";

/**
 * useAnalytics — Sends analytics events to /api/analytics.
 * Fire-and-forget: failures are silently ignored to not disrupt UX.
 */
export function useAnalytics() {
  const { sessionId } = useAppStore();
  const queue = useRef<Array<{ event: AnalyticsEvent; metadata: Record<string, unknown> }>>([]);
  const isFlushing = useRef(false);

  const flush = useCallback(async () => {
    if (isFlushing.current || queue.current.length === 0) return;
    isFlushing.current = true;

    const batch = queue.current.splice(0);
    try {
      await Promise.allSettled(
        batch.map(({ event, metadata }) =>
          fetch("/api/analytics", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ event, metadata }),
            keepalive: true,
          })
        )
      );
    } finally {
      isFlushing.current = false;
    }
  }, []);

  const track = useCallback(
    (event: AnalyticsEvent, metadata: Record<string, unknown> = {}) => {
      queue.current.push({
        event,
        metadata: { ...metadata, session_id: sessionId, ts: Date.now() },
      });
      // Debounced flush
      setTimeout(flush, 500);
    },
    [sessionId, flush]
  );

  return { track };
}
