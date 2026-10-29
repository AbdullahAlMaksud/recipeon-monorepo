import { IngredientPicker } from "@/components/sections/ingredient-picker";

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="how-section section-space">
      <div className="container">
        <div className="section-heading section-heading-wide">
          <span className="section-kicker">HOW IT WORKS</span>
          <h2>A little of this.<br /><span>A lot of delicious.</span></h2>
          <p>Pick what is already in your kitchen. Recipeon helps you turn everyday ingredients into a meal worth looking forward to.</p>
        </div>
        <IngredientPicker />
        <div className="micro-steps">
          <div><span className="step-number">01</span><p><strong>Pick your ingredients</strong><small>Start with what is in your fridge or pantry.</small></p></div>
          <div><span className="step-number">02</span><p><strong>Find your match</strong><small>Discover ideas that fit your ingredients.</small></p></div>
          <div><span className="step-number">03</span><p><strong>Make it happen</strong><small>Follow a recipe and enjoy the meal.</small></p></div>
        </div>
      </div>
    </section>
  );
}
