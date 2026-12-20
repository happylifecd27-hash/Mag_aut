import Image from "next/image";
import Link from "next/link";
import { getPublishedPosts } from "@/lib/posts";
import { getSiteImage } from "@/lib/site-images";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const dynamic = "force-dynamic";

const partners = [
  { name: "Emirates Fashion Week", image: "/emirates-fashion-week.png", style: "partner-card-red" },
  { name: "World Art Fashion Week Dubai", image: "/world-art-fashion-week-dubai.png", style: "partner-card-dark" },
  { name: "Milan Fashion Days", image: "/milan-fashion-days.jpeg", style: "partner-card-logo" },
  { name: "Paris Fashion Days", image: "/paris-fashion-days.jpeg", style: "partner-card-logo" },
  { name: "Pava Rutti — Mabe Nde Zero", image: "/pava-rutti-mabe-nde-zero.jpeg", style: "partner-card-photo" },
];

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "long", year: "numeric" })
    .format(new Date(`${date}T12:00:00`));
}

export default async function Home() {
  const [posts, homeLogo, castingImage] = await Promise.all([
    getPublishedPosts(),
    getSiteImage("home-logo"),
    getSiteImage("home-casting"),
  ]);
  const lead = posts.find((post) => post.featured) ?? posts[0];
  const stories = posts.filter((post) => post.id !== lead?.id).slice(0, 3);

  return (
    <>
      <SiteHeader />
      <main>
        <section className="brand-hero" aria-labelledby="brand-hero-title">
          <div className="brand-hero-topline">
            <span>INTERNATIONAL DIGITAL EDITION • LUXURY &amp; FASHION</span>
            <span>DUBAI <b>↔</b> PARIS</span>
          </div>
          <div className="brand-hero-logo">
            <Image
              src={homeLogo.imageUrl}
              alt={homeLogo.altText}
              width={homeLogo.width}
              height={homeLogo.height}
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 760px) 94vw, 76vw"
            />
          </div>
          <p className="eyebrow">FASHION · CULTURE · LUXURY</p>
          <h1 id="brand-hero-title">Where Luxury<br /><em>Meets Vision.</em></h1>
          <p className="brand-hero-intro">
            An international digital publication curating high fashion, cultural icons, and bold creative stories across Dubai, Paris, and global stages.
          </p>
        </section>

        {lead && (
          <section className="cover-feature" aria-label="Featured story">
            <Link className="cover-feature-image" href={`/articles/${lead.slug}`} aria-label={`Read ${lead.title}`}>
              <Image src={lead.imageUrl} alt={lead.imageAlt} fill unoptimized={lead.imageUrl.startsWith("http")} fetchPriority="high" sizes="(max-width: 760px) 100vw, 52vw" />
              <span className="cover-feature-index">THE EDITORIAL COVER</span>
            </Link>
            <div className="cover-feature-copy">
              <p className="eyebrow"><span className="eyebrow-dot" /> THE LATEST STORY</p>
              <p className="story-meta">{lead.category} <span>·</span> {formatDate(lead.publishedAt)}</p>
              <h2>{lead.title}</h2>
              <p className="story-excerpt">{lead.excerpt}</p>
              <Link className="read-link" href={`/articles/${lead.slug}`}>Read the story <span>↗</span></Link>
            </div>
          </section>
        )}

        <section className="stories-section section-wrap" id="stories">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE JOURNAL</p>
              <h2>Selected <em>stories.</em></h2>
            </div>
            <p className="section-intro">Portraits, ideas and images<br />from two cities and beyond.</p>
          </div>

          {stories.length > 0 ? (
            <div className="story-grid">
              {stories.map((post, index) => (
                <article className="story-card" key={post.id}>
                  <Link className="story-card-image" href={`/articles/${post.slug}`}>
                    <Image src={post.imageUrl} alt={post.imageAlt} fill unoptimized={post.imageUrl.startsWith("http")} sizes="(max-width: 760px) 100vw, 33vw" />
                    <span className="image-number">{String(index + 1).padStart(2, "0")}</span>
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
              <p>New stories are taking shape.<br />Come back soon.</p>
            </div>
          )}
          {posts.length > 1 && <Link className="all-stories-link" href="/galerie">Explore the gallery <span>↗</span></Link>}
        </section>

        <section className="casting-section">
          <div className="casting-copy">
            <p className="eyebrow">CASTING & TALENT</p>
            <h2>A fresh face.<br />A point of <em>view.</em></h2>
            <p>We welcome submissions from models, photographers, designers, and creatives with a distinct visual identity for upcoming digital features and editorial shoots.</p>
            <Link className="button button-light" href="/contact">Introduce yourself <span>↗</span></Link>
          </div>
          <div className="casting-image">
            <Image
              src={castingImage.imageUrl}
              alt={castingImage.altText}
              fill
              unoptimized={castingImage.imageUrl.startsWith("http")}
              sizes="(max-width: 760px) 100vw, 48vw"
            />
            <span>DUBAI · PARIS · EVERYWHERE</span>
          </div>
        </section>

        <section className="partners-section section-wrap" aria-labelledby="partners-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">OUR PARTNERS</p>
              <h2 id="partners-title">Creative <em>partners.</em></h2>
            </div>
            <p className="section-intro">Connected to the fashion,<br />art and culture communities.</p>
          </div>
          <div className="partner-marquee">
            <div className="partner-track">
              {[0, 1].map((copy) => (
                <div className="partner-set" key={copy} aria-hidden={copy === 1}>
                  {partners.map((partner) => (
                    <figure className={`partner-card ${partner.style ?? ""}`} key={partner.name}>
                      <Image
                        src={partner.image}
                        alt={copy === 0 ? partner.name : ""}
                        fill
                        sizes="(max-width: 650px) 240px, 280px"
                      />
                    </figure>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="collaboration-section section-wrap" id="collaborate">
          <div className="section-heading">
            <div>
              <p className="eyebrow">WORK WITH AUTUMN</p>
              <h2>Make room for<br /><em>good stories.</em></h2>
            </div>
            <p className="section-intro">For thoughtful ideas, creative partnerships<br />and editorial enquiries.</p>
          </div>
          <div className="collaboration-grid">
            <article><span>01</span><h3>Editorial features</h3><p>Share a person, place or perspective our readers should know.</p></article>
            <article><span>02</span><h3>Creative collaborations</h3><p>Bring a considered idea to life with our editorial team.</p></article>
            <article><span>03</span><h3>Partnership enquiries</h3><p>Start a conversation about working together across Dubai and Paris.</p></article>
          </div>
          <Link className="read-link" href="/contact">Tell us about your idea <span>↗</span></Link>
        </section>

        <section className="magazine-note">
          <p className="eyebrow">AUTUMN GLAMOUR MAGAZINE</p>
          <h2>Two cities.<br /><em>One open conversation.</em></h2>
          <p>From Dubai to Paris, we follow the details, people and ideas that make culture feel alive.</p>
          <Link className="button button-dark" href="/about">Discover Autumn <span>↗</span></Link>
        </section>

        <section className="dispatch-callout">
          <div>
            <p className="eyebrow">A NOTE FROM AUTUMN</p>
            <h2>Good things,<br /><em>occasionally.</em></h2>
          </div>
          <p>Stories, images and ideas from Dubai and Paris, delivered every now and then.</p>
          <a className="button button-light" href="#newsletter">Join the dispatch <span>↗</span></a>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
