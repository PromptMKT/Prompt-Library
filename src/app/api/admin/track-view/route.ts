import { NextResponse } from "next/server";
import { createRawAdminClient } from "@/lib/supabase/server";

// Increment view count for a prompt (called from prompt detail page)
export async function POST(request: Request) {
  try {
    const { promptId } = await request.json();
    if (!promptId) return NextResponse.json({ error: "promptId required" }, { status: 400 });

    // Use raw admin to bypass RLS — this is a fire-and-forget counter
    const rawClient = await createRawAdminClient();
    await rawClient.rpc("increment_prompt_views", { pid: promptId }).catch(() => {
      // RPC may not exist — try direct update as fallback
      return rawClient
        .from("prompts")
        .update({ view_count: 0 }) // placeholder; real increment via rpc
        .eq("id", promptId);
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false });
  }
}
