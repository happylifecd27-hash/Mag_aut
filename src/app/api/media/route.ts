import { isAdminAuthenticated } from "@/lib/auth";
import { isSameOrigin } from "@/lib/request-security";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";

const maxImageBytes = 5 * 1024 * 1024;
const maxVideoBytes = 100 * 1024 * 1024;
const imageTypes = [
  { mime: "image/jpeg", extension: "jpg", signature: (bytes: Buffer) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
  { mime: "image/png", extension: "png", signature: (bytes: Buffer) => bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { mime: "image/webp", extension: "webp", signature: (bytes: Buffer) => bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP" },
  { mime: "image/gif", extension: "gif", signature: (bytes: Buffer) => ["GIF87a", "GIF89a"].includes(bytes.toString("ascii", 0, 6)) },
];
const videoTypes = [
  { mime: "video/mp4", extension: "mp4", signature: (bytes: Buffer) => bytes.toString("ascii", 4, 8) === "ftyp" },
  { mime: "video/webm", extension: "webm", signature: (bytes: Buffer) => bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])) },
];

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Unauthorized request." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Your session has expired." }, { status: 401 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > maxVideoBytes + 64 * 1024) {
    return NextResponse.json({ error: "Media files must be 100 MB or smaller." }, { status: 413 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid media file." }, { status: 400 });
  }
  const image = formData.get("image");
  const video = formData.get("video");
  if ((image !== null && video !== null) || (image === null && video === null)) {
    return NextResponse.json({ error: "Choose one image or video file." }, { status: 400 });
  }
  const file = image ?? video;
  const isVideo = video !== null;
  const maxBytes = isVideo ? maxVideoBytes : maxImageBytes;
  if (!(file instanceof File) || file.size === 0 || file.size > maxBytes) {
    return NextResponse.json({
      error: isVideo ? "Choose a video smaller than 100 MB." : "Choose an image smaller than 5 MB.",
    }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const type = (isVideo ? videoTypes : imageTypes).find(
    (candidate) => candidate.mime === file.type && candidate.signature(bytes),
  );
  if (!type) {
    return NextResponse.json(
      { error: isVideo ? "Unsupported video format. Use MP4 or WebM." : "Unsupported format. Use JPG, PNG, WebP or GIF." },
      { status: 415 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const filename = `${randomUUID()}.${type.extension}`;
  const { error } = await supabase.storage
    .from("autumn-media")
    .upload(filename, bytes, { contentType: type.mime, upsert: false });
  if (error) {
    console.error("Could not upload media to Supabase Storage:", error);
    return NextResponse.json({ error: "Unable to save the media file." }, { status: 500 });
  }

  const { data } = supabase.storage.from("autumn-media").getPublicUrl(filename);
  return NextResponse.json(
    { url: data.publicUrl, path: filename, mediaType: isVideo ? "video" : "image" },
    { status: 201 },
  );
}
