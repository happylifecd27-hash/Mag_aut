import { isAdminAuthenticated } from "@/lib/auth";
import { deletePost, getAllPosts, savePost } from "@/lib/posts";
import { isSameOrigin } from "@/lib/request-security";
import { validatePost } from "@/lib/validation";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: RouteContext) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Unauthorized request." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Your session has expired." }, { status: 401 });
  }
  const { id } = await context.params;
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
    return NextResponse.json(await savePost(validated.data, id));
  } catch (error) {
    if (error instanceof Error && error.message === "Article not found.") {
      return NextResponse.json({ error: "Story not found." }, { status: 404 });
    }
    if (error instanceof Error && error.message.includes("already exists")) {
      return NextResponse.json({ error: "This URL is already used by another story." }, { status: 409 });
    }
    console.error("Could not update article:", error);
    return NextResponse.json({ error: "Unable to save the story." }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Unauthorized request." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Your session has expired." }, { status: 401 });
  }
  const { id } = await context.params;
  if (!(await deletePost(id))) {
    return NextResponse.json({ error: "Story not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function GET(_request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Your session has expired." }, { status: 401 });
  }
  const { id } = await context.params;
  const post = (await getAllPosts()).find((item) => item.id === id);
  return post
    ? NextResponse.json(post)
    : NextResponse.json({ error: "Story not found." }, { status: 404 });
}
