import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/Navbar";
import { HistoryClient } from "./HistoryClient";
import type { TranslationEntry } from "@/types";

export const metadata: Metadata = {
  title: "Translation History",
  description: "View your past sign language translations",
};

export default async function HistoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login?redirectTo=/history");

  const { data: translations } = await supabase
    .from("translations")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="min-h-dvh flex flex-col bg-surface-950">
      <Navbar user={user} />
      <main className="flex-1">
        <HistoryClient
          initialTranslations={(translations as TranslationEntry[]) ?? []}
        />
      </main>
    </div>
  );
}
