"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { createClient } from "@/lib/supabase/client";
import type { UserProfile, SupportedLanguage } from "@/types";
import { SUPPORTED_LANGUAGES } from "@/types";
import { cn } from "@/utils";

export function ProfileClient({ profile }: { profile: UserProfile }) {
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>(profile.preferred_language);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = createClient() as any;
    const { error } = await db.from("profiles").update({ full_name: fullName, preferred_language: preferredLanguage, updated_at: new Date().toISOString() }).eq("id", profile.id);
    setSaving(false);
    if (error) toast.error("Failed to save"); else toast.success("Profile updated!");
  };

  const joinDate = new Date(profile.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" });

  return (
    <div className="page-container py-6 max-w-3xl">
      <h1 className="section-title mb-6">Profile</h1>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-4">
          <div className="card p-6 text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand-500/30">
              <span className="text-3xl font-display font-bold text-white">{(profile.full_name ?? profile.email).charAt(0).toUpperCase()}</span>
            </div>
            <p className="font-display font-bold text-surface-100 truncate">{profile.full_name || "Anonymous User"}</p>
            <p className="text-xs text-surface-500 font-mono truncate mt-0.5">{profile.email}</p>
          </div>
          <div className="card p-4 space-y-3">
            <StatRow label="Total Translations" value={profile.total_translations.toString()} />
            <StatRow label="Member Since" value={joinDate} />
            <StatRow label="Language" value={SUPPORTED_LANGUAGES.find((l) => l.code === profile.preferred_language)?.nativeName ?? "English"} />
          </div>
        </div>
        <div className="md:col-span-2">
          <div className="card p-6 space-y-5">
            <h2 className="text-sm font-mono font-semibold text-surface-200 uppercase tracking-wider">Account Settings</h2>
            <div>
              <label htmlFor="fullName" className="label">Full Name</label>
              <input id="fullName" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" placeholder="Your name" />
            </div>
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" type="email" value={profile.email} disabled className="input-field opacity-60 cursor-not-allowed" />
              <p className="text-xs text-surface-600 mt-1.5 font-mono">Email cannot be changed</p>
            </div>
            <div>
              <label className="label">Default Output Language</label>
              <div className="flex gap-2 flex-wrap">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button key={lang.code} onClick={() => setPreferredLanguage(lang.code)}
                    className={cn("px-4 py-2 rounded-xl text-sm font-mono font-semibold transition-all border",
                      preferredLanguage === lang.code ? "bg-brand-500 text-white border-brand-500" : "bg-surface-800 text-surface-400 border-surface-700")}
                    aria-pressed={preferredLanguage === lang.code}>{lang.nativeName}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
              {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              Save Changes
            </button>
          </div>
          <div className="card p-6 mt-6 border-red-500/20">
            <h2 className="text-sm font-mono font-semibold text-red-400 uppercase tracking-wider mb-2">Danger Zone</h2>
            <p className="text-sm text-surface-400 font-mono mb-4">Permanently delete your account and all data.</p>
            <button onClick={() => toast("Contact support to delete your account", { icon: "ℹ️" })}
              className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl text-sm font-mono font-semibold transition-colors">
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-xs font-mono text-surface-500">{label}</span>
      <span className="text-sm font-mono font-semibold text-surface-200">{value}</span>
    </div>
  );
}
