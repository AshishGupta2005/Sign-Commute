"use client";

import { useState, useMemo } from "react";
import toast from "react-hot-toast";
import type { TranslationEntry, SupportedLanguage } from "@/types";
import { SUPPORTED_LANGUAGES } from "@/types";
import { useTranslations } from "@/hooks/useTranslations";
import { cn, formatTime, formatConfidence } from "@/utils";
import { getSpeechSynthesizer } from "@/lib/speech";

interface HistoryClientProps {
  initialTranslations: TranslationEntry[];
}

export function HistoryClient({ initialTranslations }: HistoryClientProps) {
  const [translations, setTranslations] = useState(initialTranslations);
  const [filterLang, setFilterLang] = useState<SupportedLanguage | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { deleteTranslation } = useTranslations();

  const filtered = useMemo(() => translations.filter((t) => {
    const matchesLang = filterLang === "all" || t.language === filterLang;
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || t.text.toLowerCase().includes(q) || t.sign.toLowerCase().includes(q);
    return matchesLang && matchesSearch;
  }), [translations, filterLang, searchQuery]);

  const grouped = useMemo(() => {
    const groups: Record<string, TranslationEntry[]> = {};
    filtered.forEach((t) => {
      const date = new Date(t.created_at).toLocaleDateString("en-IN", {
        weekday: "long", year: "numeric", month: "long", day: "numeric",
      });
      if (!groups[date]) groups[date] = [];
      groups[date].push(t);
    });
    return groups;
  }, [filtered]);

  const handleDelete = async (id: string) => {
    setTranslations((prev) => prev.filter((t) => t.id !== id));
    try { await deleteTranslation(id); toast.success("Deleted"); }
    catch { toast.error("Failed to delete"); }
  };

  const handleSpeak = (text: string, language: SupportedLanguage) =>
    getSpeechSynthesizer().speak(text, { language });

  const handleExport = () => {
    const csv = ["Date,Sign,Text,Language,Confidence",
      ...filtered.map((t) => `"${new Date(t.created_at).toISOString()}","${t.sign}","${t.text}","${t.language}","${t.confidence}"`)
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `signcommute-history-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported to CSV");
  };

  return (
    <div className="page-container py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="section-title">Translation History</h1>
          <p className="text-sm text-surface-500 font-mono mt-0.5">{translations.length} total</p>
        </div>
        <button onClick={handleExport} className="btn-secondary text-sm" disabled={filtered.length === 0}>Export CSV</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search translations..." className="input-field pl-10" aria-label="Search translations" />
        </div>
        <div className="flex gap-1.5">
          <button onClick={() => setFilterLang("all")} className={cn("px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all", filterLang === "all" ? "bg-brand-500 text-white" : "bg-surface-800 text-surface-400 hover:bg-surface-700")}>All</button>
          {SUPPORTED_LANGUAGES.map((lang) => (
            <button key={lang.code} onClick={() => setFilterLang(lang.code)}
              className={cn("px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all", filterLang === lang.code ? "bg-brand-500 text-white" : "bg-surface-800 text-surface-400 hover:bg-surface-700")}>
              {lang.nativeName}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-surface-400 font-mono">
            {translations.length === 0 ? "No translations yet. Start in the Dashboard!" : "No results match your filters."}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([date, items]) => (
            <div key={date}>
              <h2 className="text-xs font-mono font-semibold text-surface-500 uppercase tracking-wider mb-3">{date}</h2>
              <div className="card divide-y divide-surface-800 overflow-hidden">
                {items.map((t) => (
                  <div key={t.id} className="flex items-center gap-4 p-3 hover:bg-surface-800/30 transition-colors">
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
                      <span className="text-sm font-mono font-bold text-brand-400">
                        {t.sign.length > 3 ? t.sign.charAt(0) : t.sign}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-surface-100 truncate">{t.text}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs font-mono text-surface-500">
                        <span>{formatTime(new Date(t.created_at).getTime())}</span>
                        <span>·</span>
                        <span className={cn(t.confidence >= 0.8 ? "text-emerald-500" : t.confidence >= 0.6 ? "text-yellow-500" : "text-red-500")}>
                          {formatConfidence(t.confidence)}
                        </span>
                        <span>·</span>
                        <span className="uppercase">{t.language}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button onClick={() => handleSpeak(t.text, t.language)}
                        className="p-2 rounded-lg text-surface-400 hover:text-brand-400 hover:bg-brand-500/10 transition-colors" aria-label={`Speak: ${t.text}`}>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                        </svg>
                      </button>
                      <button onClick={() => handleDelete(t.id)}
                        className="p-2 rounded-lg text-surface-400 hover:text-red-400 hover:bg-red-500/10 transition-colors" aria-label={`Delete: ${t.text}`}>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
