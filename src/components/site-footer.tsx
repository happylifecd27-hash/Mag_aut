import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter-form";

const instagramUrl = "https://www.instagram.com/autumnglamour_mag/";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <Link className="footer-wordmark" href="/">AUTUMN<span>®</span></Link>
          <p>Un regard libre sur la mode, la culture et celles et ceux qui les font vivre.</p>
        </div>
        <nav className="footer-column" aria-label="Navigation de pied de page">
          <h2 className="footer-heading">Menu</h2>
          <ul className="footer-links">
            <li><Link href="/">Accueil</Link></li>
            <li><Link href="/#stories">Le magazine</Link></li>
            <li><Link href="/galerie">La galerie</Link></li>
            <li><Link href="/about">À propos</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </nav>
        <div className="footer-column">
          <h2 className="footer-heading">Nous contacter</h2>
          <ul className="footer-links">
            <li><a href="mailto:autumntv@outlook.be">autumntv@outlook.be</a></li>
            <li><a href="tel:+971589379782">+971 58 937 9782</a></li>
            <li><Link href="/contact#visit">Sharjah, Émirats arabes unis</Link></li>
          </ul>
        </div>
        <div className="footer-column">
          <h2 className="footer-heading">Réseaux</h2>
          <ul className="footer-links">
            <li>
              <a href={instagramUrl} target="_blank" rel="noreferrer">
                Instagram <span aria-hidden="true">↗</span>
              </a>
            </li>
          </ul>
        </div>
        <div className="footer-column footer-newsletter">
          <h2 className="footer-heading">La lettre Autumn</h2>
          <p>Une sélection d’histoires et d’images, de temps en temps.</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} AUTUMN GLAMOUR MAGAZINE. Tous droits réservés.</p>
        <a href="https://wa.me/243977250567" target="_blank" rel="noopener noreferrer">
          Fait par jo_crt
        </a>
      </div>
    </footer>
  );
}
