import { isAdminAuthenticated } from "@/lib/auth";
import { isSameOrigin } from "@/lib/request-security";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";

const maxImageBytes = 5 * 1024 * 1024;
const imageTypes = [
  { mime: "image/jpeg", extension: "jpg", signature: (bytes: Buffer) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
  { mime: "image/png", extension: "png", signature: (bytes: Buffer) => bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { mime: "image/webp", extension: "webp", signature: (bytes: Buffer) => bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP" },
  { mime: "image/gif", extension: "gif", signature: (bytes: Buffer) => ["GIF87a", "GIF89a"].includes(bytes.toString("ascii", 0, 6)) },
];

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Requête non autorisée." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Session expirée." }, { status: 401 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > maxImageBytes + 64 * 1024) {
    return NextResponse.json({ error: "L’image ne doit pas dépasser 5 Mo." }, { status: 413 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Fichier image invalide." }, { status: 400 });
  }
  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0 || file.size > maxImageBytes) {
    return NextResponse.json({ error: "Choisis une image de moins de 5 Mo." }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const type = imageTypes.find(
    (candidate) => candidate.mime === file.type && candidate.signature(bytes),
  );
  if (!type) {
    return NextResponse.json(
      { error: "Format non pris en charge. Utilise JPG, PNG, WebP ou GIF." },
      { status: 415 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const filename = `${randomUUID()}.${type.extension}`;
  const { error } = await supabase.storage
    .from("autumn-media")
    .upload(filename, bytes, { contentType: type.mime, upsert: false });
  if (error) {
    console.error("Could not upload image to Supabase Storage:", error);
    return NextResponse.json({ error: "Impossible d’enregistrer l’image." }, { status: 500 });
  }

  const { data } = supabase.storage.from("autumn-media").getPublicUrl(filename);
  return NextResponse.json({ url: data.publicUrl }, { status: 201 });
}
