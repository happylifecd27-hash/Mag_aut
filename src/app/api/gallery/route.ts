import { isAdminAuthenticated } from "@/lib/auth";
import { getAllGalleryItems, saveGalleryItem } from "@/lib/gallery";
import { validateGalleryItem } from "@/lib/gallery-validation";
import { isSameOrigin } from "@/lib/request-security";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Your session has expired." }, { status: 401 });
  }
  return NextResponse.json(await getAllGalleryItems());
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Unauthorized request." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Your session has expired." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const validated = validateGalleryItem(body);
  if (!validated.success) {
    return NextResponse.json({ error: validated.message }, { status: 400 });
  }

  try {
    return NextResponse.json(await saveGalleryItem(validated.data), { status: 201 });
  } catch (error) {
    console.error("Could not save gallery item:", error);
    return NextResponse.json({ error: "Unable to save the gallery item." }, { status: 500 });
  }
}
