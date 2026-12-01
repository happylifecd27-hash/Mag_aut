import type { Post } from "./posts";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const maxTitle = 160;
const maxExcerpt = 320;
const maxContent = 100_000;

export function validatePost(value: unknown):
  | { success: true; data: Omit<Post, "id" | "updatedAt"> }
  | { success: false; message: string } {
  if (typeof value !== "object" || value === null) {
    return { success: false, message: "Check the story fields." };
  }
  const item = value as Record<string, unknown>;
  const requiredText = ["title", "slug", "excerpt", "content", "category", "author", "publishedAt", "imageUrl", "imageAlt"];
  if (requiredText.some((key) => typeof item[key] !== "string")) {
    return { success: false, message: "Some required text fields are missing." };
  }

  const title = (item.title as string).trim();
  const slug = (item.slug as string).trim().toLowerCase();
  const excerpt = (item.excerpt as string).trim();
  const content = item.content as string;
  const category = (item.category as string).trim();
  const author = (item.author as string).trim();
  const publishedAt = item.publishedAt as string;
  const imageUrl = (item.imageUrl as string).trim();
  const imageAlt = (item.imageAlt as string).trim();

  if (!title || title.length > maxTitle) {
    return { success: false, message: `The title must be no longer than ${maxTitle} characters.` };
  }
  if (!slugPattern.test(slug) || slug.length > 120) {
    return { success: false, message: "The URL may only contain lowercase letters, numbers and hyphens." };
  }
  if (!excerpt || excerpt.length > maxExcerpt || !content.trim() || content.length > maxContent) {
    return { success: false, message: "Add an excerpt and story text (maximum 100,000 characters)." };
  }
  if (!category || category.length > 50 || !author || author.length > 80) {
    return { success: false, message: "The category or author name is invalid." };
  }
  const parsedDate = new Date(`${publishedAt}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(publishedAt) ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== publishedAt
  ) {
    return { success: false, message: "The publication date is invalid." };
  }
  if (!imageUrl) {
    return { success: false, message: "Add a cover image to the story." };
  }
  if (imageUrl.startsWith("/")) {
    return { success: false, message: "Use an uploaded image or a direct link from images.unsplash.com." };
  } else {
    try {
      const url = new URL(imageUrl);
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const storageOrigin = supabaseUrl ? new URL(supabaseUrl).origin : null;
      const isUnsplashImage = url.protocol === "https:" && url.hostname === "images.unsplash.com";
      const isSupabaseImage =
        storageOrigin === url.origin &&
        url.pathname.startsWith("/storage/v1/object/public/autumn-media/");
      if (!isUnsplashImage && !isSupabaseImage) {
        return { success: false, message: "Use an uploaded image or a direct link from images.unsplash.com." };
      }
    } catch {
      return { success: false, message: "The image must be a valid URL." };
    }
  }
  if (!imageAlt || imageAlt.length > 200) {
    return { success: false, message: "Add image alt text (maximum 200 characters)." };
  }
  if (typeof item.featured !== "boolean" || typeof item.published !== "boolean") {
    return { success: false, message: "The publication status is invalid." };
  }

  return {
    success: true,
    data: {
      title,
      slug,
      excerpt,
      content,
      category,
      author,
      publishedAt,
      imageUrl,
      imageAlt,
      featured: item.featured,
      published: item.published,
    },
  };
}
