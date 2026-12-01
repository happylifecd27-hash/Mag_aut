import { getAuthenticatedAdmin } from "@/lib/auth";
import { isSameOrigin } from "@/lib/request-security";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Unauthorized request." }, { status: 403 });
  }
  if (Number(request.headers.get("content-length") ?? 0) > 4096) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  const admin = await getAuthenticatedAdmin();
  if (!admin?.email) {
    return NextResponse.json({ error: "Your session has expired." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (
    typeof body !== "object" ||
    body === null ||
    !("currentPassword" in body) ||
    !("newPassword" in body) ||
    typeof body.currentPassword !== "string" ||
    typeof body.newPassword !== "string" ||
    body.currentPassword.length < 1 ||
    body.currentPassword.length > 1024 ||
    body.newPassword.length < 12 ||
    body.newPassword.length > 1024
  ) {
    return NextResponse.json(
      { error: "The new password must be at least 12 characters long." },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const { error: verificationError } = await supabase.auth.signInWithPassword({
    email: admin.email,
    password: body.currentPassword,
  });
  if (verificationError) {
    if (verificationError.status && verificationError.status < 500) {
      return NextResponse.json({ error: "The current password is incorrect." }, { status: 401 });
    }
    console.error("Could not verify the current Supabase password:", verificationError);
    return NextResponse.json({ error: "The sign-in service is unavailable." }, { status: 503 });
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: body.newPassword,
  });
  if (updateError) {
    if (updateError.status && updateError.status < 500) {
      return NextResponse.json(
        { error: "Supabase rejected the new password. Check your project's password policy." },
        { status: 400 },
      );
    }
    console.error("Could not update the Supabase password:", updateError);
    return NextResponse.json({ error: "Unable to update the password." }, { status: 503 });
  }

  return NextResponse.json({ ok: true });
}
