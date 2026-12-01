import { isAdminAuthenticated } from "@/lib/auth";
import { getAllPosts, savePost } from "@/lib/posts";
import { isSameOrigin } from "@/lib/request-security";
import { validatePost } from "@/lib/validation";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Your session has expired." }, { status: 401 });
  }
  return NextResponse.json(await getAllPosts());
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
  const validated = validatePost(body);
  if (!validated.success) {
    return NextResponse.json({ error: validated.message }, { status: 400 });
  }
  try {
    return NextResponse.json(await savePost(validated.data), { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("already exists")) {
      return NextResponse.json({ error: "This URL is already used by another story." }, { status: 409 });
    }
    console.error("Could not save article:", error);
    return NextResponse.json({ error: "Unable to save the story." }, { status: 500 });
  }
}
