import type { Post } from "./posts";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const uploadedImagePattern = /^\/uploads\/[0-9a-f-]{36}\.(jpg|png|webp|gif)$/;
const maxTitle = 160;
const maxExcerpt = 320;
const maxContent = 100_000;

export function validatePost(value: unknown):
  | { success: true; data: Omit<Post, "id" | "updatedAt"> }
  | { success: false; message: string } {
  if (typeof value !== "object" || value === null) {
    return { success: false, message: "Vérifie les champs de l’article." };
  }
  const item = value as Record<string, unknown>;
  const requiredText = ["title", "slug", "excerpt", "content", "category", "author", "publishedAt", "imageUrl", "imageAlt"];
  if (requiredText.some((key) => typeof item[key] !== "string")) {
    return { success: false, message: "Certains champs texte sont manquants." };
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
    return { success: false, message: `Le titre doit contenir au maximum ${maxTitle} caractères.` };
  }
  if (!slugPattern.test(slug) || slug.length > 120) {
    return { success: false, message: "L’URL doit utiliser des lettres minuscules, chiffres et tirets." };
  }
  if (!excerpt || excerpt.length > maxExcerpt || !content.trim() || content.length > maxContent) {
    return { success: false, message: "Ajoute un résumé et un texte d’article (100 000 caractères maximum)." };
  }
  if (!category || category.length > 50 || !author || author.length > 80) {
    return { success: false, message: "La catégorie ou le nom de l’auteur est invalide." };
  }
  const parsedDate = new Date(`${publishedAt}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(publishedAt) ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== publishedAt
  ) {
    return { success: false, message: "La date de publication est invalide." };
  }
  if (!imageUrl) {
    return { success: false, message: "Ajoute une image de couverture à l’article." };
  }
  if (imageUrl.startsWith("/")) {
    if (!uploadedImagePattern.test(imageUrl)) {
      return { success: false, message: "Le chemin de l’image importée est invalide." };
    }
  } else {
    try {
      const url = new URL(imageUrl);
      if (url.protocol !== "https:" || url.hostname !== "images.unsplash.com") {
        return { success: false, message: "Utilise une image importée ou un lien direct depuis images.unsplash.com." };
      }
    } catch {
      return { success: false, message: "L’image doit être une URL valide ou un chemin local." };
    }
  }
  if (!imageAlt || imageAlt.length > 200) {
    return { success: false, message: "Ajoute un texte alternatif de 200 caractères maximum." };
  }
  if (typeof item.featured !== "boolean" || typeof item.published !== "boolean") {
    return { success: false, message: "Le statut de publication est invalide." };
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
