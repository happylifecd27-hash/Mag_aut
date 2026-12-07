"use client";

import Link from "next/link";
import { useState } from "react";

const links = [
  { href: "/#stories", label: "Stories" },
  { href: "/galerie", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteMobileNavigation() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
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
  );
}
