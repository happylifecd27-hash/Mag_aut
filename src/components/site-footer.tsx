import Link from "next/link";
import Image from "next/image";
import { NewsletterForm } from "@/components/newsletter-form";
import { getSiteImage } from "@/lib/site-images";

const instagramUrl = "https://www.instagram.com/autumnglamour_mag/";

export async function SiteFooter() {
  const logo = await getSiteImage("footer-logo");

  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <Link className="footer-wordmark" href="/" aria-label="Autumn Glamour Magazine home">
            <Image
              src={logo.imageUrl}
              alt={logo.altText}
              width={logo.width}
              height={logo.height}
            />
          </Link>
          <p>An international digital publication exploring luxury, fashion, and the creatives shaping modern culture.</p>
        </div>
        <nav className="footer-column" aria-label="Footer navigation">
          <h2 className="footer-heading">Explore</h2>
          <ul className="footer-links">
            <li><Link href="/#stories">Stories</Link></li>
            <li><Link href="/galerie">Gallery</Link></li>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </nav>
        <div className="footer-column">
          <h2 className="footer-heading">Contact</h2>
          <ul className="footer-links">
            <li><a href="mailto:contact@autumn-mag.com">contact@autumn-mag.com</a></li>
            <li><a href="tel:+971589074933">+971 58 907 4933</a></li>
            <li><Link href="/contact#visit">Sharjah, United Arab Emirates</Link></li>
          </ul>
        </div>
        <div className="footer-column">
          <h2 className="footer-heading">Follow</h2>
          <ul className="footer-links">
            <li>
              <a href={instagramUrl} target="_blank" rel="noreferrer">
                Instagram <span aria-hidden="true">↗</span>
              </a>
            </li>
          </ul>
        </div>
        <div className="footer-column footer-newsletter" id="newsletter">
          <h2 className="footer-heading">The Autumn Dispatch</h2>
          <p>Stories, images and ideas from Dubai and Paris, occasionally.</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} AUTUMN GLAMOUR MAGAZINE. All rights reserved.</p>
        <a href="https://wa.me/243977250567" target="_blank" rel="noopener noreferrer">
          Made by jo_crt
        </a>
      </div>
    </footer>
  );
}
