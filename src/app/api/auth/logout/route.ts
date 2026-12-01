import { isSameOrigin } from "@/lib/request-security";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Unauthorized request." }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Could not sign out from Supabase:", error);
    return NextResponse.json({ error: "Unable to sign out." }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
