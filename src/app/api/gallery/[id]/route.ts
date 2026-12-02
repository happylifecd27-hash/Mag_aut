import { isAdminAuthenticated } from "@/lib/auth";
import { deleteGalleryItem, saveGalleryItem } from "@/lib/gallery";
import { validateGalleryItem } from "@/lib/gallery-validation";
import { isSameOrigin } from "@/lib/request-security";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteContext) {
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

  const { id } = await params;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: previous, error: previousError } = await supabase
      .from("gallery_items")
      .select("storage_path")
      .eq("id", id)
      .maybeSingle();
    if (previousError) throw previousError;
    if (!previous) return NextResponse.json({ error: "Gallery item not found." }, { status: 404 });

    const saved = await saveGalleryItem(validated.data, id);
    if (previous.storage_path && previous.storage_path !== saved.storagePath) {
      const { error } = await supabase.storage.from("autumn-media").remove([previous.storage_path]);
      if (error) {
        console.error("Could not remove replaced gallery media:", error);
        return NextResponse.json({
          ...saved,
          warning: "The gallery item was updated, but its previous media file could not be removed.",
        });
      }
    }
    return NextResponse.json(saved);
  } catch (error) {
    console.error("Could not update gallery item:", error);
    return NextResponse.json({ error: "Unable to update the gallery item." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Unauthorized request." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Your session has expired." }, { status: 401 });
  }

  const { id } = await params;
  try {
    const item = await deleteGalleryItem(id);
    if (!item) return NextResponse.json({ error: "Gallery item not found." }, { status: 404 });

    if (item.storagePath) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.storage.from("autumn-media").remove([item.storagePath]);
      if (error) {
        console.error("Could not remove deleted gallery media:", error);
        return NextResponse.json({
          warning: "The gallery item was deleted, but its media file could not be removed.",
        });
      }
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Could not delete gallery item:", error);
    return NextResponse.json({ error: "Unable to delete the gallery item." }, { status: 500 });
  }
}
