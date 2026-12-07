"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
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
          src="/autumn-header-logo.png"
          alt="Autumn Glamour Magazine"
          width={1100}
          height={337}
          loading="eager"
        />
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        {links.map((link) => <Link href={link.href} key={link.href}>{link.label}</Link>)}
      </nav>
      <div className="mobile-navigation" onKeyDown={(event) => {
        if (event.key === "Escape") setMenuOpen(false);
      }}>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu-panel"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
        {menuOpen && (
          <nav className="mobile-menu-panel" id="mobile-menu-panel" aria-label="Mobile navigation">
            {links.map((link) => (
              <Link href={link.href} key={link.href} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
      <Link className="header-note" href="/contact">Dubai <span>·</span> Paris</Link>
    </header>
  );
}
