import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "About",
  description:
    "Discover Autumn Glamour Magazine: independent stories on fashion, culture and the people shaping what's next.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="info-page about-page">
        <div className="info-eyebrow"><span className="eyebrow-dot" /> OUR STORY</div>
        <section className="about-hero">
          <div className="about-copy">
            <p className="eyebrow">AUTUMN GLAMOUR MAGAZINE</p>
            <h1>One lens,<br />countless <em>stories.</em></h1>
            <p className="about-lead">
              Autumn is an independent magazine exploring the meeting points of fashion, culture and ideas, between Dubai and Paris.
            </p>
            <p className="about-body-copy">
              We tell stories of singular journeys, creative gestures and images that stay with us.
              With curiosity and intention, we make space for emerging voices and enduring craft.
            </p>
            <Link className="read-link" href="/#stories">Explore the magazine <span>↗</span></Link>
          </div>
          <div className="about-image">
            <Image
              src="https://images.unsplash.com/photo-1612653847835-514a16f16dc3?auto=format&fit=crop&w=1400&q=85"
              alt="A creative workspace arranged around a magazine"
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
          <Link className="button button-dark" href="/contact">Write to the editors <span>↗</span></Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
