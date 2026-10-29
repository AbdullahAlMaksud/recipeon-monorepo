import Link from "next/link";
import { Leaf, ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <Link href="#home" className="brand" aria-label="Recipeon home">
          <span className="brand-icon"><Leaf size={20} strokeWidth={2.6} fill="currentColor" /></span>
          <span>recipeon</span>
        </Link>
        <p>Better ingredients. Better meals.</p>
        <nav aria-label="Footer navigation">
          <Link href="#features">Features</Link>
          <Link href="#how-it-works">How it works</Link>
          <Link href="#download">Download <ArrowUpRight size={13} /></Link>
        </nav>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Recipeon. Made for everyday cooking.</span>
        <span>Good food starts with what you have.</span>
      </div>
    </footer>
  );
}
