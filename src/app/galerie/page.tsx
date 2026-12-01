import type { Metadata } from "next";
import Image from "next/image";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Galerie",
  description: "Une galerie d’images autour de la mode, de la culture et des beaux moments d’Autumn.",
  alternates: { canonical: "/galerie" },
};

const gallery = [
  {
    src: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85",
    alt: "Silhouette mode dans les rues de Paris",
    label: "Le mouvement",
    shape: "gallery-tall",
  },
  {
    src: "https://images.unsplash.com/photo-1677404838822-2dd8ebf3e2c4?auto=format&fit=crop&w=900&q=85",
    alt: "Nature morte autour de la beauté et de la mode",
    label: "Objets choisis",
    shape: "",
  },
  {
    src: "https://images.unsplash.com/photo-1605543494419-899f1dbd149a?auto=format&fit=crop&w=900&q=85",
    alt: "Architecture contemporaine sous les arbres",
    label: "Hors les murs",
    shape: "",
  },
  {
    src: "https://images.unsplash.com/photo-1654892968823-ea564870a96f?auto=format&fit=crop&w=1200&q=85",
    alt: "Revues et images soigneusement composées",
    label: "À feuilleter",
    shape: "gallery-wide",
  },
];

export default function GalleryPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="gallery-section section-wrap" aria-label="Galerie d’images">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-dot" /> IMAGES EN LIBERTÉ</p>
              <h1>La <em>galerie.</em></h1>
            </div>
            <p className="section-intro">Un regard en images sur la mode, la culture et les instants qui nous inspirent.</p>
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
