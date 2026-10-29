"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Leaf, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const links = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#download", label: "Download" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() { setMenuOpen(false); }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="#home" className="brand" aria-label="Recipeon home" onClick={closeMenu}>
          <span className="brand-icon"><Leaf size={21} strokeWidth={2.6} fill="currentColor" /></span>
          <span>recipeon</span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
        </nav>
        <Button asChild size="sm" className="header-download">
          <Link href="#download" onClick={closeMenu}>Get the app <ArrowUpRight size={15} /></Link>
        </Button>
        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
      {menuOpen && (
        <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
          {links.map((link) => <Link key={link.href} href={link.href} onClick={closeMenu}>{link.label}<ArrowUpRight size={14} /></Link>)}
        </nav>
      )}
    </header>
  );
}
