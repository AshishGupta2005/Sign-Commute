"use client";

import { useState } from "react";
import type { User } from "@supabase/supabase-js";
import { CameraFeed } from "@/components/camera/CameraFeed";
import { SignDisplay } from "@/components/ui/SignDisplay";
import { TranscriptPanel } from "@/components/translation/TranscriptPanel";
import { SettingsPanel } from "@/components/ui/SettingsPanel";
import { useAppStore } from "@/lib/store";
import { cn } from "@/utils";

type TabId = "translate" | "settings";

interface DashboardClientProps {
  user: User;
}

export function DashboardClient({ user }: DashboardClientProps) {
  const [activeTab, setActiveTab] = useState<TabId>("translate");
  const { recognition, settings } = useAppStore();

  return (
    <div className="page-container py-4 md:py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="section-title">
            Live Translation
          </h1>
          <p className="text-sm text-surface-500 font-mono mt-0.5">
            Welcome back, {user.email?.split("@")[0]}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex bg-surface-900 border border-surface-800 rounded-xl p-1">
          {(["translate", "settings"] as TabId[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-1.5 rounded-lg text-xs font-mono font-semibold capitalize transition-all",
                activeTab === tab
                  ? "bg-brand-500 text-white shadow-sm"
                  : "text-surface-400 hover:text-surface-200"
              )}
              aria-pressed={activeTab === tab}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "translate" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Camera — takes most of the width */}
          <div className="lg:col-span-7 space-y-4">
            <CameraFeed className="aspect-video w-full" />

            {/* Sign display below camera on mobile */}
            <div className="lg:hidden">
              <SignDisplay
                prediction={recognition.confirmedSign ?? recognition.currentPrediction}
                language={settings.language}
              />
            </div>
          </div>

          {/* Right panel */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Sign display — desktop only */}
            <div className="hidden lg:block">
              <SignDisplay
                prediction={recognition.confirmedSign ?? recognition.currentPrediction}
                language={settings.language}
              />
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-2">
              <StatCard
                label="FPS"
                value={recognition.fps.toString()}
                color={recognition.fps >= 25 ? "emerald" : recognition.fps >= 15 ? "yellow" : "red"}
              />
              <StatCard
                label="Hands"
                value={recognition.detectedHands.length.toString()}
                color="brand"
              />
              <StatCard
                label="Signs"
                value={useAppStore.getState().transcript.length.toString()}
                color="accent"
              />
            </div>

            {/* Transcript */}
            <TranscriptPanel className="flex-1" />
          </div>
        </div>
      )}

      {activeTab === "settings" && (
        <div className="max-w-lg">
          <SettingsPanel />
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: "emerald" | "brand" | "accent" | "red" | "yellow";
}) {
  const colors = {
    emerald: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
    brand: "text-brand-400 border-brand-500/20 bg-brand-500/5",
    accent: "text-accent-400 border-accent-500/20 bg-accent-500/5",
    red: "text-red-400 border-red-500/20 bg-red-500/5",
    yellow: "text-yellow-400 border-yellow-500/20 bg-yellow-500/5",
  };

  return (
    <div className={cn("rounded-xl border p-3 text-center", colors[color])}>
      <p className="text-xl font-display font-bold">{value}</p>
      <p className="text-xs font-mono text-surface-500 mt-0.5 uppercase tracking-wider">
        {label}
      </p>
    </div>
  );
}
