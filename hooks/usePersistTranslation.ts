"use client";

import { useEffect, useRef } from "react";
import { useAppStore } from "@/lib/store";

/**
 * usePersistTranslation — Watches for confirmed signs and persists them
 * to Supabase via the /api/translate route.
 * Batches requests to avoid hammering the API.
 */
export function usePersistTranslation(enabled = true) {
  const { recognition, settings, sessionId } = useAppStore();
  const lastSavedSign = useRef<string | null>(null);
  const lastSavedTime = useRef<number>(0);

  useEffect(() => {
    if (!enabled) return;

    const confirmed = recognition.confirmedSign;
    if (!confirmed) return;

    const key = `${confirmed.sign}_${Math.floor(confirmed.timestamp / 2000)}`;
    if (key === lastSavedSign.current) return; // Deduplicate within 2s window
    if (Date.now() - lastSavedTime.current < 1500) return; // Rate limit

    lastSavedSign.current = key;
    lastSavedTime.current = Date.now();

    // Fire-and-forget
    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sign: confirmed.sign,
        text: getTranslationText(confirmed.sign, settings.language),
        language: settings.language,
        confidence: confirmed.confidence,
        session_id: sessionId,
      }),
    }).catch(() => {}); // Silent fail — offline resilience
  }, [recognition.confirmedSign, settings.language, sessionId, enabled]);
}

// Import inline to avoid circular deps
function getTranslationText(signId: string, language: string): string {
  const translations: Record<string, Record<string, string>> = {
    HELLO:     { en: "Hello",    hi: "नमस्ते",      bn: "হ্যালো" },
    THANK_YOU: { en: "Thank you", hi: "धन्यवाद",   bn: "ধন্যবাদ" },
    YES:       { en: "Yes",      hi: "हाँ",          bn: "হ্যাঁ" },
    NO:        { en: "No",       hi: "नहीं",         bn: "না" },
    PLEASE:    { en: "Please",   hi: "कृपया",        bn: "অনুগ্রহ করে" },
    SORRY:     { en: "Sorry",    hi: "माफ करें",     bn: "দুঃখিত" },
    HELP:      { en: "Help",     hi: "मदद",          bn: "সাহায্য" },
    GOOD:      { en: "Good",     hi: "अच्छा",        bn: "ভালো" },
    BAD:       { en: "Bad",      hi: "बुरा",         bn: "খারাপ" },
    WATER:     { en: "Water",    hi: "पानी",         bn: "জল" },
    FOOD:      { en: "Food",     hi: "खाना",         bn: "খাবার" },
    I_LOVE_YOU:{ en: "I love you", hi: "मैं तुमसे प्यार करता हूँ", bn: "আমি তোমাকে ভালোবাসি" },
  };
  return translations[signId]?.[language] ?? signId;
}
