import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { SupportedLanguage } from "@/types";

export async function GET() {
  try {
    const supabase = await createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { data, error } = await db.from("profiles").select("*").eq("id", user.id).single();
    if (error) throw error;
    return NextResponse.json({ data, success: true });
  } catch (err) { return NextResponse.json({ error: (err as Error).message }, { status: 500 }); }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json() as { full_name?: string; preferred_language?: string };
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if ("full_name" in body) updates.full_name = body.full_name;
    if ("preferred_language" in body) {
      if (!["en","hi","bn"].includes(body.preferred_language as string)) return NextResponse.json({ error: "Invalid language" }, { status: 400 });
      updates.preferred_language = body.preferred_language as SupportedLanguage;
    }
    const { data, error } = await db.from("profiles").update(updates).eq("id", user.id).select().single();
    if (error) throw error;
    return NextResponse.json({ data, success: true });
  } catch (err) { return NextResponse.json({ error: (err as Error).message }, { status: 500 }); }
}
