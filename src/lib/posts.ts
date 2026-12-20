import "server-only";

import localPosts from "../../data/posts.json";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  publishedAt: string;
  imageUrl: string;
  imageAlt: string;
  featured: boolean;
  published: boolean;
  updatedAt: string;
};

type PostInput = Omit<Post, "id" | "updatedAt">;

function toPost(row: {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  published_at: string;
  image_url: string;
  image_alt: string;
  featured: boolean;
  published: boolean;
  updated_at: string;
}): Post {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    category: row.category,
    author: row.author,
    publishedAt: row.published_at,
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
    featured: row.featured,
    published: row.published,
    updatedAt: row.updated_at,
  };
}

function toRow(input: PostInput) {
  return {
    title: input.title,
    slug: input.slug,
    excerpt: input.excerpt,
    content: input.content,
    category: input.category,
    author: input.author,
    published_at: input.publishedAt,
    image_url: input.imageUrl,
    image_alt: input.imageAlt,
    featured: input.featured,
    published: input.published,
  };
}

function throwPostError(error: { code?: string; message: string }): never {
  if (error.code === "23505") {
    throw new Error("An article with this URL already exists.");
  }
  throw new Error(`Supabase article operation failed: ${error.message}`);
}

export async function getAllPosts(): Promise<Post[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("published_at", { ascending: false });
  if (error) throwPostError(error);
  return data.map(toPost);
}

export async function getPublishedPosts(): Promise<Post[]> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .eq("published", true)
      .order("published_at", { ascending: false });
    if (error) throwPostError(error);
    return data.map(toPost);
  } catch (error) {
    const isNetworkFailure =
      error instanceof TypeError ||
      (error instanceof Error && /fetch failed|network error|aborted|temporarily unavailable/i.test(error.message));
    if (!isNetworkFailure) throw error;
    return (localPosts as Post[])
      .filter((post) => post.published)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }
}

export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) throwPostError(error);
  return data ? toPost(data) : undefined;
}

export async function savePost(input: PostInput, id?: string): Promise<Post> {
  const supabase = await createSupabaseServerClient();
  const query = id
    ? supabase.from("posts").update(toRow(input)).eq("id", id)
    : supabase.from("posts").insert(toRow(input));
  const { data, error } = await query.select("*").maybeSingle();
  if (error) throwPostError(error);
  if (!data) throw new Error("Article not found.");
  return toPost(data);
}

export async function deletePost(id: string): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("posts")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throwPostError(error);
  return data !== null;
}
