import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/Navbar";
import { ProfileClient } from "./ProfileClient";
import type { UserProfile } from "@/types";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?redirectTo=/profile");

  let profile = (await db.from("profiles").select("*").eq("id", user.id).single()).data;

  if (!profile) {
    const { data: np } = await db.from("profiles").insert({
      id: user.id,
      email: user.email ?? "",
      full_name: (user.user_metadata?.full_name as string) ?? null,
      avatar_url: (user.user_metadata?.avatar_url as string) ?? null,
      preferred_language: "en",
    }).select().single();
    profile = np;
  }

  const { count } = await db.from("translations").select("*", { count: "exact", head: true }).eq("user_id", user.id);

  const userProfile: UserProfile = {
    id: user.id,
    email: user.email ?? "",
    full_name: profile?.full_name ?? null,
    avatar_url: profile?.avatar_url ?? null,
    preferred_language: profile?.preferred_language ?? "en",
    created_at: profile?.created_at ?? user.created_at,
    total_translations: count ?? 0,
  };

  return (
    <div className="min-h-dvh flex flex-col bg-surface-950">
      <Navbar user={user} />
      <main className="flex-1"><ProfileClient profile={userProfile} /></main>
    </div>
  );
}
