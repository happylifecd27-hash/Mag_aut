import type { GalleryItemInput } from "@/lib/gallery";

const storagePathPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|gif|mp4|webm)$/i;

export function validateGalleryItem(value: unknown):
  | { success: true; data: GalleryItemInput }
  | { success: false; message: string } {
  if (typeof value !== "object" || value === null) {
    return { success: false, message: "Check the gallery item fields." };
  }

  const item = value as Record<string, unknown>;
  if (
    typeof item.title !== "string" ||
    typeof item.altText !== "string" ||
    typeof item.caption !== "string" ||
    typeof item.mediaType !== "string" ||
    typeof item.mediaUrl !== "string" ||
    (item.storagePath !== null && typeof item.storagePath !== "string")
  ) {
    return { success: false, message: "Some required gallery fields are missing." };
  }

  const title = item.title.trim();
  const altText = item.altText.trim();
  const caption = item.caption.trim();
  const mediaUrl = item.mediaUrl.trim();
  const mediaType = item.mediaType;
  const storagePath = item.storagePath as string | null;

  if (!title || title.length > 120 || !altText || altText.length > 200 || caption.length > 300) {
    return { success: false, message: "Check the title, alt text and caption lengths." };
  }
  if (mediaType !== "image" && mediaType !== "video") {
    return { success: false, message: "Choose an image or video." };
  }
  if (!mediaUrl || mediaUrl.length > 2048) {
    return { success: false, message: "The media URL is invalid." };
  }

  let url: URL;
  try {
    url = new URL(mediaUrl);
  } catch {
    return { success: false, message: "The media URL is invalid." };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  let storageBase: URL | null = null;
  if (supabaseUrl) {
    try {
      storageBase = new URL(supabaseUrl);
    } catch {
      return { success: false, message: "Supabase media storage is not configured correctly." };
    }
  }

  const storagePrefix = "/storage/v1/object/public/autumn-media/";
  const isStoredMedia =
    !!storageBase &&
    url.origin === storageBase.origin &&
    url.pathname.startsWith(storagePrefix) &&
    !!storagePath &&
    url.pathname.slice(storagePrefix.length) === storagePath;

  if (storagePath !== null && !storagePathPattern.test(storagePath)) {
    return { success: false, message: "The uploaded media reference is invalid." };
  }
  if (storagePath === null && mediaType !== "image") {
    return { success: false, message: "Videos must be uploaded to the media library." };
  }
  if (
    !isStoredMedia &&
    !(storagePath === null && mediaType === "image" && url.protocol === "https:" && url.hostname === "images.unsplash.com")
  ) {
    return { success: false, message: "Use an uploaded file or an image link from images.unsplash.com." };
  }

  if (storagePath) {
    const extension = storagePath.split(".").pop()?.toLowerCase();
    const pathIsVideo = extension === "mp4" || extension === "webm";
    if (pathIsVideo !== (mediaType === "video")) {
      return { success: false, message: "The uploaded file type does not match the selected media type." };
    }
  }

  return {
    success: true,
    data: { title, altText, caption, mediaType, mediaUrl, storagePath },
  };
}
