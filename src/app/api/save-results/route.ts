import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/app/lib/supabase-client";

export async function POST(req: NextRequest) {
  try {
    const { answers, matches } = await req.json();
    if (!answers || !matches) {
      return NextResponse.json({ error: "Missing results" }, { status: 400 });
    }

    const supabase = getSupabase();
    const id = crypto.randomUUID().replace(/-/g, "").slice(0, 10);

    const { error: insertError } = await supabase
      .from("results")
      .insert({ id, answers, matches });
    if (insertError) throw insertError;

    // Log the share. A failure here must not stop the link working.
    const { error: logError } = await supabase.rpc("log_quiz_event", {
      p_event_type: "share",
    });
    if (logError) console.error("share log error:", logError);

    return NextResponse.json({ id });
  } catch (err) {
    console.error("save-results error:", err);
    return NextResponse.json({ error: "Could not save results" }, { status: 500 });
  }
}
