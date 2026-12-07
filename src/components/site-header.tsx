import Image from "next/image";
import Link from "next/link";
import { getSiteImage } from "@/lib/site-images";
import { SiteMobileNavigation } from "@/components/site-mobile-navigation";

export async function SiteHeader() {
  const logo = await getSiteImage("header-logo");
  const links = [
    { href: "/#stories", label: "Stories" },
    { href: "/galerie", label: "Gallery" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="Autumn Glamour Magazine — Dubai and Paris">
        <Image
          className="wordmark-image"
          src={logo.imageUrl}
          alt={logo.altText}
          width={logo.width}
          height={logo.height}
          loading="eager"
        />
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        {links.map((link) => <Link href={link.href} key={link.href}>{link.label}</Link>)}
      </nav>
      <SiteMobileNavigation />
      <Link className="header-note" href="/contact">Dubai <span>·</span> Paris</Link>
    </header>
  );
}
