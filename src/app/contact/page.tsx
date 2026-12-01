import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contactez la rédaction d’Autumn Glamour Magazine pour une collaboration, une histoire ou une question.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className="info-page contact-page">
        <header className="contact-heading">
          <p className="eyebrow"><span className="eyebrow-dot" /> ON AIME LES BELLES CONVERSATIONS</p>
          <h1>Une idée en tête ?<br /><em>Parlons-en.</em></h1>
          <p>Une histoire à partager, une collaboration à imaginer ou simplement envie de nous écrire ? Notre rédaction sera ravie de te lire.</p>
        </header>

        <div className="contact-layout">
          <section className="contact-details" aria-label="Coordonnées">
            <div className="contact-detail-block">
              <p className="eyebrow">ÉCRIRE OU APPELER</p>
              <a href="mailto:autumntv@outlook.be">autumntv@outlook.be</a>
              <a href="tel:+971589379782">+971 58 937 9782</a>
            </div>
            <div className="contact-detail-block" id="visit">
              <p className="eyebrow">NOUS RENDRE VISITE</p>
              <address>
                Al Waleed Building<br />
                508, bâtiment nº 2702<br />
                Sharjah, Émirats arabes unis
              </address>
              <a
                className="map-link"
                href="https://maps.google.com/?q=Al+Waleed+Building+Sharjah"
                target="_blank"
                rel="noreferrer"
              >
                Ouvrir l’itinéraire <span>↗</span>
              </a>
            </div>
            <div className="contact-detail-block">
              <p className="eyebrow">HORAIRES</p>
              <p>9 h – 18 h<br />Heure locale</p>
            </div>
            <div className="contact-detail-block contact-social">
              <p className="eyebrow">SUIVRE AUTUMN</p>
              <a href="https://www.instagram.com/autumnglamour_mag/" target="_blank" rel="noreferrer">
                Instagram <span>↗</span>
              </a>
            </div>
          </section>

          <section className="contact-form-card">
            <p className="eyebrow">UN MOT POUR NOUS ?</p>
            <h2>Écrivons-nous.</h2>
            <ContactForm />
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
