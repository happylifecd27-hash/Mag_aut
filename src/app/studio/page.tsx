import { isAdminAuthenticated } from "@/lib/auth";
import { getAllGalleryItems } from "@/lib/gallery";
import { getAllPosts } from "@/lib/posts";
import Link from "next/link";
import { StudioClient } from "./studio-client";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function StudioPage() {
  const authenticated = await isAdminAuthenticated();
  const posts = authenticated ? await getAllPosts() : [];
  const galleryItems = authenticated ? await getAllGalleryItems() : [];

  return (
    <main className="studio-page">
      <Link className="studio-back-link" href="/">← Back to the magazine</Link>
      {authenticated ? <StudioClient initialPosts={posts} initialGalleryItems={galleryItems} /> : <StudioClient />}
    </main>
  );
}
