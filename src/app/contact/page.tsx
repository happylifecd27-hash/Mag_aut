import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact the Autumn Glamour Magazine team about a collaboration, a story or an enquiry.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className="info-page contact-page">
        <header className="contact-heading">
          <p className="eyebrow"><span className="eyebrow-dot" /> GOOD CONVERSATIONS START HERE</p>
          <h1>Have a vision?<br /><em>Let&apos;s collaborate.</em></h1>
          <p>Editorial features, brand partnerships, press inquiries, or creative projects—connect directly with the Autumn Glamour Magazine team.</p>
        </header>

        <div className="contact-layout">
          <section className="contact-details" aria-label="Contact details">
            <div className="contact-detail-block">
              <p className="eyebrow">EMAIL OR CALL</p>
              <a href="mailto:contact@autumn-mag.com">contact@autumn-mag.com</a>
              <a href="tel:+971589074933">+971 58 907 4933</a>
            </div>
            <div className="contact-detail-block" id="visit">
              <p className="eyebrow">FIND US</p>
              <address>
                Al Waleed Building<br />
                Office 508, Building 2702<br />
                Sharjah, United Arab Emirates
              </address>
              <a
                className="map-link"
                href="https://maps.google.com/?q=Al+Waleed+Building+Sharjah"
                target="_blank"
                rel="noreferrer"
              >
                Get directions <span>↗</span>
              </a>
            </div>
            <div className="contact-detail-block">
              <p className="eyebrow">OFFICE HOURS</p>
              <p>9 am – 6 pm<br />UAE local time</p>
            </div>
            <div className="contact-detail-block contact-social">
              <p className="eyebrow">FOLLOW AUTUMN</p>
              <a href="https://www.instagram.com/autumnglamour_mag/" target="_blank" rel="noreferrer">
                Instagram <span>↗</span>
              </a>
            </div>
          </section>

          <section className="contact-form-card">
            <p className="eyebrow">SEND US A NOTE</p>
            <h2>Let’s connect.</h2>
            <ContactForm />
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
