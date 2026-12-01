import { createAdminSession, adminCookieName } from "@/lib/auth";
import { isSameOrigin } from "@/lib/request-security";
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";

const attempts = new Map<string, { count: number; resetAt: number }>();
const maxAttempts = 6;
const attemptWindow = 15 * 60 * 1000;

function equalSecret(actual: string, expected: string) {
  const actualBytes = Buffer.from(actual);
  const expectedBytes = Buffer.from(expected);
  if (actualBytes.length !== expectedBytes.length) return false;
  return timingSafeEqual(actualBytes, expectedBytes);
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Requête non autorisée." }, { status: 403 });
  }
  if (Number(request.headers.get("content-length") ?? 0) > 4096) {
    return NextResponse.json({ error: "Requête trop volumineuse." }, { status: 413 });
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (
    !adminEmail ||
    !adminPassword ||
    adminPassword.length < 12 ||
    !process.env.SESSION_SECRET ||
    Buffer.byteLength(process.env.SESSION_SECRET) < 32
  ) {
    return NextResponse.json(
      { error: "Configure un e-mail, un mot de passe d’au moins 12 caractères et une clé de session de 32 octets minimum." },
      { status: 503 },
    );
  }

  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const key = `${ip}:${adminEmail}`;
  const now = Date.now();
  const current = attempts.get(key);
  if (current && current.resetAt > now && current.count >= maxAttempts) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessaie dans quelques minutes." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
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
    return NextResponse.json({ error: "Adresse e-mail ou mot de passe invalide." }, { status: 400 });
  }

  const emailMatches = body.email.trim().toLowerCase() === adminEmail;
  const passwordMatches = equalSecret(body.password, adminPassword);
  if (!emailMatches || !passwordMatches) {
    attempts.set(key, {
      count: current && current.resetAt > now ? current.count + 1 : 1,
      resetAt: current && current.resetAt > now ? current.resetAt : now + attemptWindow,
    });
    return NextResponse.json({ error: "Adresse e-mail ou mot de passe incorrect." }, { status: 401 });
  }

  attempts.delete(key);
  try {
    const response = NextResponse.json({ ok: true });
    response.cookies.set(adminCookieName, createAdminSession(adminEmail), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return response;
  } catch (error) {
    console.error("Could not create admin session:", error);
    return NextResponse.json({ error: "La configuration de session est invalide." }, { status: 503 });
  }
}
