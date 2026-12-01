"use client";

import Link from "next/link";
import { useState } from "react";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { href: "/", label: "Accueil" },
    { href: "/galerie", label: "Galerie" },
    { href: "/about", label: "À propos" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="Autumn, accueil">
        <span>AUTUMN</span>
        <small>MAGAZINE · PARIS</small>
      </Link>
      <nav className="main-nav" aria-label="Navigation principale">
        {links.map((link) => <Link href={link.href} key={link.href}>{link.label}</Link>)}
      </nav>
      <div className="mobile-navigation" onKeyDown={(event) => {
        if (event.key === "Escape") setMenuOpen(false);
      }}>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu-panel"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
        {menuOpen && (
          <nav className="mobile-menu-panel" id="mobile-menu-panel" aria-label="Navigation mobile">
            {links.map((link) => (
              <Link href={link.href} key={link.href} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
      <Link className="header-note" href="/contact">Nous écrire <span>↗</span></Link>
    </header>
  );
}
