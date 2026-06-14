import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { SupportedLanguage } from "@/types";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json() as { sign: string; text: string; language: SupportedLanguage; confidence: number; session_id?: string };
    const { sign, text, language, confidence, session_id } = body;
    if (!sign || !text || !language || confidence == null) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    if (confidence < 0 || confidence > 1) return NextResponse.json({ error: "Invalid confidence" }, { status: 400 });

    const { data, error } = await db.from("translations").insert({ user_id: user.id, sign: sign.trim(), text: text.trim(), language, confidence, session_id: session_id ?? null }).select().single();
    if (error) throw error;

    db.from("analytics").insert({ user_id: user.id, event: "sign_recognized", metadata: { sign, language, confidence } }).then(() => {}).catch(() => {});

    return NextResponse.json({ data, success: true });
  } catch (err) { return NextResponse.json({ error: (err as Error).message }, { status: 500 }); }
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "50"), 200);
    const language = searchParams.get("language") as SupportedLanguage | null;

    let query = db.from("translations").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(limit);
    if (language) query = query.eq("language", language);
    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ data, success: true });
  } catch (err) { return NextResponse.json({ error: (err as Error).message }, { status: 500 }); }
}
