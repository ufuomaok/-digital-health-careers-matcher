import { NextResponse } from "next/server";
import { getSupabase } from "@/app/lib/supabase-client";

export async function POST() {
  try {
    const supabase = getSupabase();
    const { error } = await supabase.rpc("log_quiz_event", {
      p_event_type: "completion",
    });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("quiz-complete error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
