import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPostBySlug } from "@/lib/posts";

export const dynamic = "force-dynamic";

type ArticlePageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/articles/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      images: post.imageUrl ? [{ url: post.imageUrl, alt: post.imageAlt }] : undefined,
      publishedTime: post.publishedAt,
      authors: [post.author],
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const paragraphs = post.content.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
  const date = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "long", year: "numeric" })
    .format(new Date(`${post.publishedAt}T12:00:00`));
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NODE_ENV === "production" ? "https://autumn-mag.com" : "http://localhost:3000");
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.imageUrl ? [new URL(post.imageUrl, siteUrl).toString()] : undefined,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: "Autumn Glamour Magazine — Dubai & Paris" },
    mainEntityOfPage: new URL(`/articles/${post.slug}`, siteUrl).toString(),
  };

  return (
    <>
      <SiteHeader />
      <main className="article-page">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        <div className="article-topline"><Link href="/">← Magazine</Link><span>{post.category}</span><span>{date}</span></div>
        <header className="article-header">
          <p className="eyebrow">AN AUTUMN STORY</p>
          <h1>{post.title}</h1>
          <p className="article-deck">{post.excerpt}</p>
          <p className="article-byline">By {post.author} <span>·</span> {date}</p>
        </header>
        {post.imageUrl && (
          <div className="article-cover">
            <Image src={post.imageUrl} alt={post.imageAlt} fill unoptimized={post.imageUrl.startsWith("http")} fetchPriority="high" sizes="100vw" />
          </div>
        )}
        <article className="article-body">
          {paragraphs.map((paragraph, index) => (
            <p className={index === 0 ? "article-first-paragraph" : ""} key={`${index}-${paragraph.slice(0, 20)}`}>
              {paragraph}
            </p>
          ))}
          <div className="article-endmark">✳</div>
        </article>
        <div className="article-back"><Link className="read-link" href="/">Keep reading <span>↗</span></Link></div>
      </main>
      <SiteFooter />
    </>
  );
}
