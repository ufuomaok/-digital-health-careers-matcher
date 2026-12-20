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

    // Count the share. A failure here must not stop the link working.
    const { error: rpcError } = await supabase.rpc("increment_counter", {
      counter_id: "shares",
    });
    if (rpcError) {
      const { data } = await supabase
        .from("counter")
        .select("count")
        .eq("id", "shares")
        .single();
      if (data) {
        await supabase
          .from("counter")
          .update({ count: data.count + 1 })
          .eq("id", "shares");
      }
    }

    return NextResponse.json({ id });
  } catch (err) {
    console.error("save-results error:", err);
    return NextResponse.json({ error: "Could not save results" }, { status: 500 });
  }
}
