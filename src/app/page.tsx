import Image from "next/image";
import Link from "next/link";
import { getPublishedPosts } from "@/lib/posts";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const dynamic = "force-dynamic";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "long", year: "numeric" })
    .format(new Date(`${date}T12:00:00`));
}

export default async function Home() {
  const posts = await getPublishedPosts();
  const lead = posts.find((post) => post.featured) ?? posts[0];
  const stories = posts.filter((post) => post.id !== lead?.id).slice(0, 3);

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> LE MAGAZINE DES TEMPS PRÉSENTS</p>
            <h1>La beauté<br />des <em>choses</em><br />qui restent.</h1>
            <div className="hero-bottom">
              <p>Un regard libre sur la mode, la culture et celles et ceux qui les font vivre.</p>
              <a className="round-link" href="#stories" aria-label="Découvrir les histoires">↓</a>
            </div>
          </div>
          {lead ? (
            <Link className="hero-image-link" href={`/articles/${lead.slug}`} aria-label={`Lire ${lead.title}`}>
              <Image
                className="hero-image"
                src={lead.imageUrl}
                alt={lead.imageAlt}
                fill
                priority
                sizes="(max-width: 760px) 100vw, 52vw"
              />
              <span className="hero-image-shade" />
              <span className="hero-image-label"><span>{lead.category}</span><b>Lire le portrait ↗</b></span>
              <span className="hero-image-index">01 / À LA UNE</span>
            </Link>
          ) : (
            <div className="hero-image-link hero-image-empty">
              <div className="hero-image-empty-mark">A.</div>
              <p>Les premières histoires arrivent bientôt.</p>
            </div>
          )}
          <div className="hero-caption"><span>01 — AUTOMNE, TOUJOURS</span><span>PARIS · PARTOUT</span></div>
        </section>

        <section className="stories-section section-wrap" id="stories">
          <div className="section-heading">
            <div>
              <p className="eyebrow">LE JOURNAL · 2026</p>
              <h2>À lire <em>lentement.</em></h2>
            </div>
            <p className="section-intro">Des conversations, des idées, des images.<br />Le monde à hauteur de regard.</p>
          </div>

          {lead && (
            <Link className="lead-story" href={`/articles/${lead.slug}`}>
              <div className="lead-story-image">
                <Image src={lead.imageUrl} alt={lead.imageAlt} fill sizes="(max-width: 760px) 100vw, 58vw" />
                <span className="image-number">01</span>
              </div>
              <div className="lead-story-copy">
                <p className="story-meta">{lead.category} <span>·</span> {formatDate(lead.publishedAt)}</p>
                <h3>{lead.title}</h3>
                <p className="story-excerpt">{lead.excerpt}</p>
                <span className="read-link">Découvrir l’histoire <span>↗</span></span>
              </div>
            </Link>
          )}

          {stories.length > 0 ? (
            <div className="story-grid">
              {stories.map((post, index) => (
                <article className="story-card" key={post.id}>
                  <Link className="story-card-image" href={`/articles/${post.slug}`}>
                    <Image src={post.imageUrl} alt={post.imageAlt} fill sizes="(max-width: 760px) 100vw, 33vw" />
                    <span className="image-number">{String(index + 2).padStart(2, "0")}</span>
                  </Link>
                  <p className="story-meta">{post.category} <span>·</span> {formatDate(post.publishedAt)}</p>
                  <h3><Link href={`/articles/${post.slug}`}>{post.title}</Link></h3>
                  <p className="story-excerpt">{post.excerpt}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="coming-note">
              <span>✳</span>
              <p>De nouvelles histoires se préparent.<br />Repassez bientôt.</p>
            </div>
          )}
        </section>

        <section className="manifesto">
          <p className="eyebrow">UNE HISTOIRE DE REGARD</p>
          <blockquote>« Le style naît de ce que l’on garde,<br />et de ce que l’on ose. »</blockquote>
          <p className="manifesto-credit">— LA RÉDACTION</p>
        </section>

        <section className="newsletter">
          <div className="newsletter-mark">A.</div>
          <div>
            <p className="eyebrow">UNE LETTRE, DE TEMPS EN TEMPS</p>
            <h2>Des nouvelles<br />qui font <em>du bien.</em></h2>
          </div>
          <Link className="button button-light" href="/contact">Écrire à la rédaction <span>↗</span></Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
