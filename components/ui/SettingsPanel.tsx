"use client";

import { useAppStore } from "@/lib/store";
import { SUPPORTED_LANGUAGES } from "@/types";
import { cn } from "@/utils";
import { useTheme } from "next-themes";

interface SettingsPanelProps { className?: string; }

export function SettingsPanel({ className }: SettingsPanelProps) {
  const { settings, updateSettings } = useAppStore();
  const { theme, setTheme } = useTheme();

  return (
    <div className={cn("rounded-2xl border border-surface-800 bg-surface-900/60 overflow-hidden", className)}>
      <div className="px-4 py-3 border-b border-surface-800 bg-surface-900/80">
        <h3 className="text-sm font-mono font-semibold text-surface-200 uppercase tracking-wider">Settings</h3>
      </div>
      <div className="p-4 space-y-5">
        <SettingRow label="Output Language">
          <div className="flex gap-1.5 flex-wrap">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button key={lang.code} onClick={() => updateSettings({ language: lang.code })}
                className={cn("px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all",
                  settings.language === lang.code ? "bg-brand-500 text-white" : "bg-surface-800 text-surface-400 hover:bg-surface-700")}
                aria-pressed={settings.language === lang.code}>
                {lang.nativeName}
              </button>
            ))}
          </div>
        </SettingRow>

        <SettingRow label="Theme">
          <div className="flex gap-1.5">
            {(["light","dark","system"] as const).map((t) => (
              <button key={t} onClick={() => setTheme(t)}
                className={cn("px-3 py-1.5 rounded-lg text-xs font-mono font-semibold capitalize transition-all",
                  theme === t ? "bg-brand-500 text-white" : "bg-surface-800 text-surface-400 hover:bg-surface-700")}
                aria-pressed={theme === t}>
                {t}
              </button>
            ))}
          </div>
        </SettingRow>

        <SettingRow label="Text-to-Speech">
          <Toggle checked={settings.speechEnabled} onChange={(v) => updateSettings({ speechEnabled: v })} label="Enable speech output" />
        </SettingRow>

        {settings.speechEnabled && (
          <>
            <SettingRow label={`Speech Rate: ${settings.speechRate.toFixed(1)}x`}>
              <input type="range" min="0.5" max="2" step="0.1" value={settings.speechRate}
                onChange={(e) => updateSettings({ speechRate: parseFloat(e.target.value) })}
                className="w-full accent-brand-500" aria-label="Speech rate" />
            </SettingRow>
            <SettingRow label={`Speech Pitch: ${settings.speechPitch.toFixed(1)}`}>
              <input type="range" min="0.5" max="2" step="0.1" value={settings.speechPitch}
                onChange={(e) => updateSettings({ speechPitch: parseFloat(e.target.value) })}
                className="w-full accent-brand-500" aria-label="Speech pitch" />
            </SettingRow>
          </>
        )}

        <SettingRow label="Show Landmarks">
          <Toggle checked={settings.showLandmarks} onChange={(v) => updateSettings({ showLandmarks: v })} label="Show hand landmarks" />
        </SettingRow>

        <SettingRow label={`Confidence Threshold: ${Math.round(settings.confidenceThreshold * 100)}%`}
          description="Minimum confidence to confirm a sign">
          <input type="range" min="0.4" max="0.95" step="0.05" value={settings.confidenceThreshold}
            onChange={(e) => updateSettings({ confidenceThreshold: parseFloat(e.target.value) })}
            className="w-full accent-brand-500" aria-label="Confidence threshold" />
        </SettingRow>

        <SettingRow label="High Contrast Mode">
          <Toggle checked={settings.highContrastMode} onChange={(v) => updateSettings({ highContrastMode: v })} label="High contrast mode" />
        </SettingRow>

        <SettingRow label={`Confirm Frames: ${settings.minConfirmFrames}`}
          description="Frames to hold a sign before confirming">
          <input type="range" min="5" max="30" step="1" value={settings.minConfirmFrames}
            onChange={(e) => updateSettings({ minConfirmFrames: parseInt(e.target.value) })}
            className="w-full accent-brand-500" aria-label="Confirm frames" />
        </SettingRow>
      </div>
    </div>
  );
}

function SettingRow({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div>
        <p className="text-xs font-mono font-medium text-surface-300">{label}</p>
        {description && <p className="text-xs text-surface-600 mt-0.5">{description}</p>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cn("relative inline-flex h-5 w-9 items-center rounded-full transition-colors", checked ? "bg-brand-500" : "bg-surface-700")}>
      <span className={cn("inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform", checked ? "translate-x-[1.125rem]" : "translate-x-0.5")} />
    </button>
  );
}
