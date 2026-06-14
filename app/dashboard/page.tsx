import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/Navbar";
import { DashboardClient } from "./DashboardClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Real-time Indian Sign Language translation dashboard",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login?redirectTo=/dashboard");

  return (
    <div className="min-h-dvh flex flex-col bg-surface-950">
      <Navbar user={user} />
      <main className="flex-1">
        <DashboardClient user={user} />
      </main>
    </div>
  );
}
