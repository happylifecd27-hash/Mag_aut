import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const imageTypes: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

type RouteContext = { params: Promise<{ filename: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { filename } = await context.params;
  const match = /^([0-9a-f-]{36})\.(jpg|png|webp|gif)$/.exec(filename);
  if (!match) return new NextResponse(null, { status: 404 });

  try {
    const bytes = await readFile(path.join(process.cwd(), "data", "uploads", filename));
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": imageTypes[match[2]],
        "Content-Length": String(bytes.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": "inline",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return new NextResponse(null, { status: 404 });
    }
    console.error("Could not read uploaded image:", error);
    return NextResponse.json({ error: "Impossible de charger l’image." }, { status: 500 });
  }
}
