import { getAuthenticatedAdmin } from "@/lib/auth";
import { isSameOrigin } from "@/lib/request-security";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Requête non autorisée." }, { status: 403 });
  }
  if (Number(request.headers.get("content-length") ?? 0) > 4096) {
    return NextResponse.json({ error: "Requête trop volumineuse." }, { status: 413 });
  }

  const admin = await getAuthenticatedAdmin();
  if (!admin?.email) {
    return NextResponse.json({ error: "Session expirée." }, { status: 401 });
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
      { error: "Le nouveau mot de passe doit contenir au moins 12 caractères." },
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
      return NextResponse.json({ error: "Le mot de passe actuel est incorrect." }, { status: 401 });
    }
    console.error("Could not verify the current Supabase password:", verificationError);
    return NextResponse.json({ error: "Le service de connexion est indisponible." }, { status: 503 });
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: body.newPassword,
  });
  if (updateError) {
    if (updateError.status && updateError.status < 500) {
      return NextResponse.json(
        { error: "Supabase a refusé le nouveau mot de passe. Vérifie les règles de sécurité du projet." },
        { status: 400 },
      );
    }
    console.error("Could not update the Supabase password:", updateError);
    return NextResponse.json({ error: "La mise à jour du mot de passe a échoué." }, { status: 503 });
  }

  return NextResponse.json({ ok: true });
}
