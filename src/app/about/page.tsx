import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Découvrez Autumn Glamour Magazine : un regard indépendant sur la mode, la culture et les histoires qui nous rapprochent.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="info-page about-page">
        <div className="info-eyebrow"><span className="eyebrow-dot" /> NOTRE HISTOIRE</div>
        <section className="about-hero">
          <div className="about-copy">
            <p className="eyebrow">AUTUMN GLAMOUR MAGAZINE</p>
            <h1>Un regard,<br />mille <em>histoires.</em></h1>
            <p className="about-lead">
              Autumn est un magazine indépendant qui célèbre les rencontres entre la mode, la culture et les idées.
            </p>
            <p className="about-body-copy">
              Nous racontons les parcours singuliers, les gestes créatifs et les images qui restent en mémoire.
              Avec curiosité et intention, nous faisons place aux voix nouvelles comme aux savoir-faire qui traversent le temps.
            </p>
            <Link className="read-link" href="/#stories">Découvrir le magazine <span>↗</span></Link>
          </div>
          <div className="about-image">
            <Image
              src="https://images.unsplash.com/photo-1612653847835-514a16f16dc3?auto=format&fit=crop&w=1400&q=85"
              alt="Espace de travail créatif autour d’un magazine"
              fill
              priority
              sizes="(max-width: 760px) 100vw, 50vw"
            />
            <span>IMAGES, CULTURE, RENCONTRES — DEPUIS 2026</span>
          </div>
        </section>

        <section className="about-values">
          <div className="section-heading">
            <div>
              <p className="eyebrow">CE QUI NOUS ANIME</p>
              <h2>Un magazine <em>vivant.</em></h2>
            </div>
            <p className="section-intro">Ouvert sur le monde, attentif aux détails.<br />Toujours en mouvement.</p>
          </div>
          <div className="values-grid">
            <article>
              <span>01</span>
              <h2>La curiosité</h2>
              <p>Aller à la rencontre de nouveaux univers et regarder au-delà des évidences.</p>
            </article>
            <article>
              <span>02</span>
              <h2>Les histoires</h2>
              <p>Donner du temps aux personnes, aux idées et aux créations qui méritent d’être racontées.</p>
            </article>
            <article>
              <span>03</span>
              <h2>La liberté</h2>
              <p>Faire dialoguer mode et culture avec un regard sincère, indépendant et ouvert.</p>
            </article>
          </div>
        </section>

        <section className="about-invite">
          <p className="eyebrow">UNE HISTOIRE À PARTAGER ?</p>
          <h2>La prochaine pourrait<br />être <em>la tienne.</em></h2>
          <Link className="button button-dark" href="/contact">Écrire à la rédaction <span>↗</span></Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
