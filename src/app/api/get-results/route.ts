import { NextResponse } from "next/server";
import { getSupabase } from "@/app/lib/supabase-client";

// Adds 1 to the quiz_completions counter. Stores no personal data.
export async function POST() {
  try {
    const supabase = getSupabase();

    // Preferred: the increment_counter database function (one safe step).
    const { error: rpcError } = await supabase.rpc("increment_counter", {
      counter_id: "quiz_completions",
    });
    if (!rpcError) return NextResponse.json({ ok: true });

    // Fallback if the function hasn't been created yet: read, then write.
    const { data, error } = await supabase
      .from("counter")
      .select("count")
      .eq("id", "quiz_completions")
      .single();
    if (error || !data) throw error;

    const { error: updateError } = await supabase
      .from("counter")
      .update({ count: data.count + 1 })
      .eq("id", "quiz_completions");
    if (updateError) throw updateError;

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("quiz-complete error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
