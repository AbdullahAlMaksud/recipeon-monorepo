import Image from "next/image";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StoreBadge } from "@/components/sections/hero-section";

const highlights = ["Ideas built around your ingredients", "Recipes for everyday cooking", "A little less waste, a lot more flavour"];

export function DownloadSection() {
  return (
    <section id="download" className="download-section">
      <div className="container download-grid">
        <div className="download-copy">
          <span className="section-kicker"><Sparkles size={13} /> YOUR NEXT MEAL STARTS HERE</span>
          <h2>Cooking feels better when it starts with <span>what you have.</span></h2>
          <p>Bring a little more inspiration to your kitchen. Download Recipeon and make everyday ingredients go further.</p>
          <ul>{highlights.map((text) => <li key={text}><span><Check size={13} /></span>{text}</li>)}</ul>
          <div className="download-actions"><StoreBadge store="apple" /><StoreBadge store="google" /></div>
          <span className="download-footnote">Free to explore · Made for everyday cooking</span>
        </div>
        <div className="download-visual">
          <div className="download-orbit orbit-one" /><div className="download-orbit orbit-two" />
          <div className="floating-recipe floating-recipe-back"><span className="floating-recipe-label">YOUR SAVED IDEAS</span><Image src="/images/vegetable-omelette.jpg" alt="Vegetable omelette recipe" width={290} height={220} /><strong>Garden veggie omelette</strong><small>20 min · Easy</small></div>
          <div className="download-phone"><div className="phone-notch" /><div className="phone-status"><span>9:41</span><span>●●● ▰</span></div><div className="phone-brand"><span className="brand-icon"><LeafMini /></span><strong>recipeon</strong><span>⌕</span></div><div className="phone-search">⌕ <span>What ingredients do you have?</span></div><div className="phone-label">Recommended for you <span>See all</span></div><div className="phone-food"><Image src="/images/tomato-egg-stir-fry.jpg" alt="Tomato egg stir fry" fill sizes="250px" /></div><div className="phone-dish"><strong>Tomato Egg Stir Fry</strong><span>◷ 15 min　·　Easy</span></div><div className="phone-ingredients"><i>🍅</i><i>🥚</i><i>🧅</i><i>🧄</i><i>🥬</i></div><div className="phone-bottom"><span>⌂<small>Home</small></span><span>♡<small>Saved</small></span><span>○<small>Profile</small></span></div></div>
          <div className="floating-note-card"><span className="mini-check"><Check size={13} /></span><span><strong>Something good is cooking.</strong><small>Your next meal is closer than you think.</small></span></div>
        </div>
      </div>
    </section>
  );
}

function LeafMini() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M20.8 3.2C12 3.3 5.3 5.6 4 12.2c-.5 2.8 1.1 5.4 3.8 5.4 3.2 0 6.7-4.1 8.3-8.4-2.7 3.2-5.7 5.6-8.9 7.1C9.1 10.6 14.6 6.1 20.8 3.2Z"/><path d="M3.3 21c3.6-5.5 7-8.7 11.6-11.8" fill="none" stroke="currentColor" strokeWidth="1.2"/></svg>;
}
