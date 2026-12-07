import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteImage } from "@/lib/site-images";

export const metadata: Metadata = {
  title: "About",
  description:
    "Discover Autumn Glamour Magazine: independent stories on fashion, culture and the people shaping what's next.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const portrait = await getSiteImage("about-portrait");

  return (
    <>
      <SiteHeader />
      <main className="info-page about-page">
        <div className="info-eyebrow"><span className="eyebrow-dot" /> OUR STORY</div>
        <section className="about-hero">
          <div className="about-copy">
            <p className="eyebrow">AUTUMN GLAMOUR MAGAZINE</p>
            <h1>One vision,<br /><em>global stories.</em></h1>
            <p className="about-lead">
              Autumn Glamour Magazine is an international digital publication exploring luxury, fashion, and the creatives shaping modern culture.
            </p>
            <p className="about-body-copy">
              Through curated features and visual storytelling, we spotlight distinctive voices and influential moments worldwide.
            </p>
            <Link className="read-link" href="/#stories">Explore the magazine <span>↗</span></Link>
          </div>
          <div className="about-image">
            <Image
              src={portrait.imageUrl}
              alt={portrait.altText}
              fill
              fetchPriority="high"
              sizes="(max-width: 760px) 100vw, 50vw"
            />
            <span>IMAGES, CULTURE, CONNECTIONS — DUBAI & PARIS</span>
          </div>
        </section>

        <section className="about-values">
          <div className="section-heading">
            <div>
              <p className="eyebrow">WHAT MOVES US</p>
              <h2>A magazine <em>in motion.</em></h2>
            </div>
            <p className="section-intro">Open to the world, attentive to detail.<br />Always in motion.</p>
          </div>
          <div className="values-grid">
            <article>
              <span>01</span>
              <h2>Curiosity</h2>
              <p>Discovering new worlds and looking beyond the obvious.</p>
            </article>
            <article>
              <span>02</span>
              <h2>Stories</h2>
              <p>Making room for the people, ideas and creations worth sharing.</p>
            </article>
            <article>
              <span>03</span>
              <h2>Independence</h2>
              <p>Bringing fashion and culture together with an honest, open point of view.</p>
            </article>
          </div>
        </section>

        <section className="about-invite">
          <p className="eyebrow">HAVE A STORY TO SHARE?</p>
          <h2>The next one could<br />be <em>yours.</em></h2>
          <p>Your story belongs in the spotlight. Reach out to our editorial team to discuss upcoming features and partnerships.</p>
          <Link className="button button-dark" href="/contact">Write to the editors <span>↗</span></Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
