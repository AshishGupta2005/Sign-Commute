import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { event, metadata } = await request.json() as { event: string; metadata?: Record<string, unknown> };
    if (!event || typeof event !== "string") return NextResponse.json({ error: "Invalid event" }, { status: 400 });
    const ALLOWED = ["session_start","session_end","camera_start","camera_stop","sign_recognized","language_changed","speech_toggled"];
    if (!ALLOWED.includes(event)) return NextResponse.json({ error: "Unknown event" }, { status: 400 });

    const { error } = await db.from("analytics").insert({ user_id: user.id, event, metadata: metadata ?? {} });
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (err) { return NextResponse.json({ error: (err as Error).message }, { status: 500 }); }
}

export async function GET() {
  try {
    const supabase = await createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const [{ data: translations }, { data: events }] = await Promise.all([
      db.from("translations").select("language, confidence").eq("user_id", user.id).limit(500),
      db.from("analytics").select("event").eq("user_id", user.id).gte("created_at", new Date(Date.now() - 30*24*60*60*1000).toISOString()).limit(1000),
    ]);

    const tList: Array<{ language: string; confidence: number }> = translations ?? [];
    const total = tList.length;
    const avgConf = total > 0 ? tList.reduce((s, t) => s + t.confidence, 0) / total : 0;
    const byLang = tList.reduce<Record<string, number>>((acc, t) => { acc[t.language] = (acc[t.language] ?? 0) + 1; return acc; }, {});
    const sessions = ((events ?? []) as Array<{ event: string }>).filter((e) => e.event === "session_start").length;

    return NextResponse.json({ data: { totalTranslations: total, avgConfidence: Math.round(avgConf * 100), byLanguage: byLang, sessionCount: sessions }, success: true });
  } catch (err) { return NextResponse.json({ error: (err as Error).message }, { status: 500 }); }
}
