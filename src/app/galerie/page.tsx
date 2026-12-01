import type { Metadata } from "next";
import Image from "next/image";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Gallery",
  description: "A visual journal of fashion, culture and the moments that inspire Autumn.",
  alternates: { canonical: "/galerie" },
};

const gallery = [
  {
    src: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85",
    alt: "A fashion silhouette on a city street",
    label: "In motion",
    shape: "gallery-tall",
  },
  {
    src: "https://images.unsplash.com/photo-1677404838822-2dd8ebf3e2c4?auto=format&fit=crop&w=900&q=85",
    alt: "A still life inspired by beauty and fashion",
    label: "Objects of note",
    shape: "",
  },
  {
    src: "https://images.unsplash.com/photo-1605543494419-899f1dbd149a?auto=format&fit=crop&w=900&q=85",
    alt: "Contemporary architecture framed by trees",
    label: "Beyond the frame",
    shape: "",
  },
  {
    src: "https://images.unsplash.com/photo-1654892968823-ea564870a96f?auto=format&fit=crop&w=1200&q=85",
    alt: "Magazines and carefully composed images",
    label: "The printed page",
    shape: "gallery-wide",
  },
];

export default function GalleryPage() {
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
              <figure className={`gallery-item ${item.shape}`} key={item.src}>
                <div className="gallery-image">
                  <Image src={item.src} alt={item.alt} fill sizes="(max-width: 760px) 50vw, 33vw" />
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
                <figcaption>{item.label}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
