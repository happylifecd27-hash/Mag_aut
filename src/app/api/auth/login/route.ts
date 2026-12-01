import { isSameOrigin } from "@/lib/request-security";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const attempts = new Map<string, { count: number; resetAt: number }>();
const maxAttempts = 6;
const attemptWindow = 15 * 60 * 1000;

function recordFailedAttempt(key: string) {
  const now = Date.now();
  const current = attempts.get(key);
  attempts.set(key, {
    count: current && current.resetAt > now ? current.count + 1 : 1,
    resetAt: current && current.resetAt > now ? current.resetAt : now + attemptWindow,
  });
}

async function clearSupabaseSession(supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>) {
  const { error } = await supabase.auth.signOut();
  if (error) console.error("Could not clear the rejected Supabase session:", error);
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Unauthorized request." }, { status: 403 });
  }
  if (Number(request.headers.get("content-length") ?? 0) > 4096) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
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
    !("email" in body) ||
    !("password" in body) ||
    typeof body.email !== "string" ||
    typeof body.password !== "string" ||
    body.email.length > 254 ||
    body.password.length > 1024
  ) {
    return NextResponse.json({ error: "Invalid email address or password." }, { status: 400 });
  }

  const email = body.email.trim().toLowerCase();
  const key = `${request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown"}:${email}`;
  const now = Date.now();
  const current = attempts.get(key);
  if (current && current.resetAt > now && current.count >= maxAttempts) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a few minutes." },
      { status: 429 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password: body.password,
  });
  if (authError) {
    if (authError.status && authError.status < 500) {
      recordFailedAttempt(key);
      return NextResponse.json(
        { error: "Incorrect email address or password." },
        { status: 401 },
      );
    }
    console.error("Could not sign in with Supabase:", authError);
    return NextResponse.json({ error: "The sign-in service is unavailable." }, { status: 503 });
  }
  if (!authData.user) {
    recordFailedAttempt(key);
    return NextResponse.json(
      { error: "Incorrect email address or password." },
      { status: 401 },
    );
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", authData.user.id)
    .maybeSingle();
  if (adminError) {
    await clearSupabaseSession(supabase);
    console.error("Could not verify the Supabase administrator role:", adminError);
    return NextResponse.json({ error: "Unable to verify the account." }, { status: 503 });
  }
  if (!admin) {
    await clearSupabaseSession(supabase);
    return NextResponse.json({ error: "This account does not have administrator access." }, { status: 403 });
  }

  attempts.delete(key);
  return NextResponse.json({ ok: true });
}
