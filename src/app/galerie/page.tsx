import type { Metadata } from "next";
import Image from "next/image";
import { getPublishedGalleryItems } from "@/lib/gallery";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Gallery",
  description: "A visual journal of fashion, culture and the moments that inspire Autumn.",
  alternates: { canonical: "/galerie" },
};

export default async function GalleryPage() {
  const gallery = await getPublishedGalleryItems();

  return (
    <>
      <SiteHeader />
      <main>
        <section className="gallery-section section-wrap" aria-label="Image gallery">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-dot" /> VISUAL JOURNAL</p>
              <h1>The <em>gallery.</em></h1>
            </div>
            <p className="section-intro">A visual perspective on fashion, culture and the moments that inspire us.</p>
          </div>
          <div className="gallery-grid">
            {gallery.map((item, index) => (
              <figure
                className={`gallery-item ${index === 0 ? "gallery-tall" : ""} ${index === 3 ? "gallery-wide" : ""}`}
                key={item.id}
              >
                <div className="gallery-image">
                  {item.mediaType === "image" ? (
                    <Image src={item.mediaUrl} alt={item.altText} fill sizes="(max-width: 760px) 50vw, 33vw" />
                  ) : (
                    <video
                      src={item.mediaUrl}
                      aria-label={item.altText}
                      controls
                      playsInline
                      preload="metadata"
                    />
                  )}
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
                {item.caption && <figcaption>{item.caption}</figcaption>}
              </figure>
            ))}
          </div>
          {gallery.length === 0 && <p className="coming-note">New visual stories are on their way.</p>}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
