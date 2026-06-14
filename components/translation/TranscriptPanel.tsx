"use client";

import { useRef, useEffect } from "react";
import { cn, formatTime } from "@/utils";
import { useAppStore } from "@/lib/store";
import type { TranscriptMessage } from "@/types";

interface TranscriptPanelProps {
  className?: string;
}

export function TranscriptPanel({ className }: TranscriptPanelProps) {
  const { transcript, clearTranscript } = useAppStore();
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript.length]);

  return (
    <div className={cn(
      "flex flex-col rounded-2xl border border-surface-800 bg-surface-900/60 overflow-hidden",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-surface-800 bg-surface-900/80">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <h3 className="text-sm font-mono font-semibold text-surface-200 uppercase tracking-wider">
            Transcript
          </h3>
          <span className="text-xs bg-surface-800 text-surface-400 rounded-full px-2 py-0.5 font-mono">
            {transcript.length}
          </span>
        </div>
        <button
          onClick={clearTranscript}
          className="text-xs text-surface-500 hover:text-surface-300 transition-colors font-mono px-2 py-1 rounded hover:bg-surface-800"
          aria-label="Clear transcript"
        >
          Clear
        </button>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto p-3 space-y-2 min-h-[200px] max-h-[400px] scrollbar-thin"
        role="log"
        aria-label="Translation transcript"
        aria-live="polite"
      >
        {transcript.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-8 gap-2">
            <svg className="w-10 h-10 text-surface-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-sm text-surface-600 font-mono">
              Signs will appear here...
            </p>
          </div>
        ) : (
          <>
            {transcript.map((msg) => (
              <TranscriptItem key={msg.id} message={msg} />
            ))}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Copy all button */}
      {transcript.length > 0 && (
        <div className="px-3 py-2 border-t border-surface-800">
          <button
            onClick={() => {
              const text = transcript.map((m) => m.text).join(" ");
              navigator.clipboard.writeText(text).catch(console.warn);
            }}
            className="w-full text-xs font-mono text-brand-400 hover:text-brand-300 transition-colors py-1.5 rounded-lg hover:bg-brand-500/10 border border-transparent hover:border-brand-500/20"
          >
            Copy all text
          </button>
        </div>
      )}
    </div>
  );
}

function TranscriptItem({ message }: { message: TranscriptMessage }) {
  const confPct = Math.round(message.confidence * 100);

  return (
    <div className={cn(
      "flex items-start gap-3 p-2.5 rounded-xl",
      "bg-surface-800/50 hover:bg-surface-800/80 transition-colors",
      "animate-slide-up"
    )}>
      {/* Sign badge */}
      <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-brand-500/20 border border-brand-500/20 flex items-center justify-center">
        <span className="text-xs font-mono font-bold text-brand-400 truncate max-w-[28px] text-center">
          {message.sign.length > 3 ? message.sign.charAt(0) : message.sign}
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-surface-100 truncate">
          {message.text}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-surface-500 font-mono">
            {formatTime(message.timestamp)}
          </span>
          <span className={cn(
            "text-xs font-mono",
            confPct >= 80 ? "text-emerald-500" : confPct >= 60 ? "text-yellow-500" : "text-red-500"
          )}>
            {confPct}%
          </span>
          <span className="text-xs text-surface-600 font-mono uppercase">
            {message.language}
          </span>
        </div>
      </div>
    </div>
  );
}
