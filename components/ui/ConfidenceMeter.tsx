"use client";

import { cn, formatConfidence } from "@/utils";

interface ConfidenceMeterProps {
  confidence: number;
  className?: string;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
}

export function ConfidenceMeter({
  confidence,
  className,
  showLabel = true,
  size = "md",
}: ConfidenceMeterProps) {
  const pct = Math.round(confidence * 100);

  const getColor = () => {
    if (pct >= 85) return "from-emerald-400 to-emerald-500";
    if (pct >= 70) return "from-brand-400 to-brand-500";
    if (pct >= 50) return "from-yellow-400 to-amber-500";
    return "from-red-400 to-red-500";
  };

  const getLabel = () => {
    if (pct >= 85) return "High";
    if (pct >= 70) return "Good";
    if (pct >= 50) return "Fair";
    return "Low";
  };

  const heights = { sm: "h-1.5", md: "h-2.5", lg: "h-4" };
  const textSizes = { sm: "text-xs", md: "text-sm", lg: "text-base" };

  return (
    <div className={cn("w-full", className)} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`Confidence: ${pct}%`}>
      {showLabel && (
        <div className={cn("flex justify-between mb-1.5", textSizes[size])}>
          <span className="font-mono font-medium text-surface-300 dark:text-surface-300">
            Confidence
          </span>
          <span className={cn("font-mono font-bold", {
            "text-emerald-400": pct >= 85,
            "text-brand-400": pct >= 70 && pct < 85,
            "text-yellow-400": pct >= 50 && pct < 70,
            "text-red-400": pct < 50,
          })}>
            {formatConfidence(confidence)} · {getLabel()}
          </span>
        </div>
      )}
      <div className={cn("w-full bg-surface-800 dark:bg-surface-900 rounded-full overflow-hidden", heights[size])}>
        <div
          className={cn("h-full rounded-full bg-gradient-to-r transition-all duration-300 ease-out", getColor())}
          style={{ width: `${pct}%` }}
        />
      </div>
      {/* Tick marks */}
      <div className="relative flex justify-between mt-0.5 px-0">
        {[0, 25, 50, 75, 100].map((tick) => (
          <div key={tick} className="flex flex-col items-center">
            <div className="w-px h-1 bg-surface-700" />
          </div>
        ))}
      </div>
    </div>
  );
}
