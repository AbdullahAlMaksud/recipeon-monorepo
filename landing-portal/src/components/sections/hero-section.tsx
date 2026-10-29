import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Apple, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

function StoreBadge({ store }: { store: "apple" | "google" }) {
  const isApple = store === "apple";
  return (
    <Link href="#download" className="store-badge" aria-label={`Get Recipeon on ${isApple ? "the App Store" : "Google Play"}`}>
      {isApple ? <Apple size={25} fill="currentColor" strokeWidth={1.5} /> : <Play size={23} fill="currentColor" strokeWidth={1.5} />}
      <span><small>{isApple ? "Download on the" : "GET IT ON"}</small><strong>{isApple ? "App Store" : "Google Play"}</strong></span>
    </Link>
  );
}

export { StoreBadge };

export function HeroSection() {
  return (
    <section id="home" className="hero-section">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> Simple ingredients. Endless possibilities.</div>
          <h1>Turn what you have into something <span>delicious.</span></h1>
          <p className="hero-description">Select the ingredients you have at home and get personalized recipe suggestions. Cook better, waste less, and enjoy every meal.</p>
          <div className="hero-actions">
            <StoreBadge store="apple" />
            <StoreBadge store="google" />
          </div>
          <div className="hero-proof"><span className="proof-avatars"><i>🍅</i><i>🥚</i><i>🥬</i></span><span>Made for real kitchens and everyday ingredients</span></div>
        </div>
        <div className="hero-visual" aria-label="Recipeon app preview">
          <div className="hero-visual-glow" />
          <div className="floating-label floating-label-top"><span className="floating-label-mark">✳</span><span><strong>Real ingredients.</strong><small>Real-life inspiration.</small></span></div>
          <Image className="hero-image" src="/images/recipeon-hero.webp" alt="Recipeon app shown on a phone among fresh ingredients" width={1024} height={1024} priority sizes="(max-width: 760px) 100vw, 52vw" />
          <div className="floating-note"><span className="note-line" /><span>Find your next<br />favourite meal.</span></div>
        </div>
      </div>
      <a className="scroll-cue" href="#how-it-works" aria-label="Scroll to ingredient picker"><span><ArrowDown size={15} /></span> Take a look around</a>
    </section>
  );
}
