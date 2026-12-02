import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export type GalleryItem = {
  id: string;
  title: string;
  altText: string;
  caption: string;
  mediaType: "image" | "video";
  mediaUrl: string;
  storagePath: string | null;
  position: number;
  published: boolean;
  createdAt: string;
};

export type GalleryItemInput = Omit<GalleryItem, "id" | "position" | "published" | "createdAt">;

type GalleryRow = {
  id: string;
  title: string;
  alt_text: string;
  caption: string;
  media_type: "image" | "video";
  media_url: string;
  storage_path: string | null;
  position: number;
  published: boolean;
  created_at: string;
};

function toGalleryItem(row: GalleryRow): GalleryItem {
  return {
    id: row.id,
    title: row.title,
    altText: row.alt_text,
    caption: row.caption,
    mediaType: row.media_type,
    mediaUrl: row.media_url,
    storagePath: row.storage_path,
    position: row.position,
    published: row.published,
    createdAt: row.created_at,
  };
}

function toRow(input: GalleryItemInput) {
  return {
    title: input.title,
    alt_text: input.altText,
    caption: input.caption,
    media_type: input.mediaType,
    media_url: input.mediaUrl,
    storage_path: input.storagePath,
  };
}

function throwGalleryError(error: { code?: string; message: string }): never {
  if (error.code === "23505") {
    throw new Error("This media file is already in the gallery.");
  }
  if (
    error.code === "PGRST205" ||
    error.message.includes("Could not find the table 'public.gallery_items' in the schema cache")
  ) {
    throw new Error(
      "The gallery database is not set up yet. Run supabase/setup.sql in the Supabase SQL Editor, then reload the app.",
    );
  }
  throw new Error(`Supabase gallery operation failed: ${error.message}`);
}

export async function getAllGalleryItems(): Promise<GalleryItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("gallery_items")
    .select("*")
    .order("position", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throwGalleryError(error);
  return data.map(toGalleryItem);
}

export async function getPublishedGalleryItems(): Promise<GalleryItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("gallery_items")
    .select("*")
    .eq("published", true)
    .order("position", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throwGalleryError(error);
  return data.map(toGalleryItem);
}

export async function saveGalleryItem(
  input: GalleryItemInput,
  id?: string,
): Promise<GalleryItem> {
  const supabase = await createSupabaseServerClient();
  const query = id
    ? supabase.from("gallery_items").update(toRow(input)).eq("id", id)
    : supabase.from("gallery_items").insert(toRow(input));
  const { data, error } = await query.select("*").maybeSingle();
  if (error) throwGalleryError(error);
  if (!data) throw new Error("Gallery item not found.");
  return toGalleryItem(data);
}

export async function deleteGalleryItem(id: string): Promise<GalleryItem | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("gallery_items")
    .delete()
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throwGalleryError(error);
  return data ? toGalleryItem(data) : null;
}
