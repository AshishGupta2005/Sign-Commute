"use client";

import { cn, formatTime } from "@/utils";
import type { SignPrediction, SupportedLanguage } from "@/types";
import { getSignTranslation } from "@/lib/isl-signs";
import { ConfidenceMeter } from "./ConfidenceMeter";

interface SignDisplayProps {
  prediction: SignPrediction | null;
  language: SupportedLanguage;
  className?: string;
}

export function SignDisplay({ prediction, language, className }: SignDisplayProps) {
  if (!prediction) {
    return (
      <div className={cn(
        "flex flex-col items-center justify-center gap-3 p-6",
        "rounded-2xl border border-surface-800 bg-surface-900/50",
        "min-h-[180px]",
        className
      )}>
        <div className="w-16 h-16 rounded-full border-2 border-dashed border-surface-700 flex items-center justify-center">
          <svg className="w-8 h-8 text-surface-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
          </svg>
        </div>
        <p className="text-sm text-surface-500 font-mono">No sign detected</p>
        <p className="text-xs text-surface-600">Show your hand to the camera</p>
      </div>
    );
  }

  const translation = getSignTranslation(prediction.sign, language);

  return (
    <div className={cn(
      "flex flex-col gap-4 p-6 rounded-2xl",
      "border border-brand-500/30 bg-gradient-to-br from-brand-950/80 to-surface-900/80",
      "animate-fade-in shadow-lg shadow-brand-500/10",
      className
    )}>
      {/* Sign label */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-brand-400 uppercase tracking-widest mb-1">
            Recognized Sign
          </p>
          <h2 className="text-5xl font-display font-bold text-white tracking-tight">
            {prediction.sign}
          </h2>
          <p className="text-xl text-brand-300 font-medium mt-1">{translation}</p>
        </div>
        <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
          <span className="text-2xl font-display font-bold text-brand-400">
            {prediction.sign.charAt(0)}
          </span>
        </div>
      </div>

      {/* Confidence */}
      <ConfidenceMeter confidence={prediction.confidence} />

      {/* Timestamp */}
      <p className="text-xs text-surface-500 font-mono text-right">
        {formatTime(prediction.timestamp)}
      </p>
    </div>
  );
}
