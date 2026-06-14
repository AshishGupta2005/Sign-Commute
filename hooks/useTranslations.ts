"use client";
import { useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { TranslationEntry, SupportedLanguage } from "@/types";

export function useTranslations() {
  const [translations, setTranslations] = useState<TranslationEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTranslations = useCallback(async (limit = 50) => {
    setLoading(true); setError(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = createClient() as any;
    try {
      const { data: { user } } = await db.auth.getUser();
      if (!user) return;
      const { data, error: dbErr } = await db.from("translations").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(limit);
      if (dbErr) throw dbErr;
      setTranslations((data as TranslationEntry[]) ?? []);
    } catch (err) { setError((err as Error).message); }
    finally { setLoading(false); }
  }, []);

  const saveTranslation = useCallback(async ({ sign, text, language, confidence, sessionId }: { sign: string; text: string; language: SupportedLanguage; confidence: number; sessionId?: string }) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = createClient() as any;
    const { data: { user } } = await db.auth.getUser();
    if (!user) return;
    await db.from("translations").insert({ user_id: user.id, sign, text, language, confidence, session_id: sessionId ?? null });
  }, []);

  const deleteTranslation = useCallback(async (id: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = createClient() as any;
    await db.from("translations").delete().eq("id", id);
    setTranslations((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { translations, loading, error, fetchTranslations, saveTranslation, deleteTranslation };
}
