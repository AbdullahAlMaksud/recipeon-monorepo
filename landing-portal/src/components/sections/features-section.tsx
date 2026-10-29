import { Heart, Clock3, Leaf, Smartphone, Sparkles, CookingPot } from "lucide-react";

const features = [
  { icon: Sparkles, title: "Smart suggestions", description: "Find recipe ideas based on the ingredients you already have." },
  { icon: Clock3, title: "Made for real life", description: "Discover quick meals for busy days and relaxed weekends." },
  { icon: Heart, title: "More mindful meals", description: "Make better use of what you buy and waste a little less." },
  { icon: Smartphone, title: "Your kitchen companion", description: "Keep your recipe inspiration close, whenever you cook." },
];

export function FeaturesSection() {
  return (
    <section id="features" className="features-section section-space">
      <div className="container">
        <div className="features-intro"><div><span className="section-kicker">THE RECIPEON DIFFERENCE</span><h2>Less wondering.<br />More <span>wonderful.</span></h2></div><p>A helpful nudge from “what should I cook?” to “that was really good.” Simple, practical, and made for your everyday kitchen.</p></div>
        <div className="feature-grid">
          {features.map(({ icon: Icon, title, description }, index) => (
            <article className="feature-card" key={title}>
              <div className="feature-icon"><Icon size={21} strokeWidth={1.8} /></div>
              <span className="feature-index">0{index + 1}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
        <div className="feature-bottom-line"><span><Leaf size={16} /> Cook what you have.</span><span><CookingPot size={16} /> Love what you make.</span></div>
      </div>
    </section>
  );
}
