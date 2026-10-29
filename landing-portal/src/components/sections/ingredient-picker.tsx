"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ArrowRight, Check, Search, X, SlidersHorizontal, Clock3, ChefHat } from "lucide-react";
import { ingredients, recipes } from "@/lib/data/landing";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const initialSelection = ["tomato", "onion", "garlic", "egg"];

export function IngredientPicker() {
  const [selected, setSelected] = useState<string[]>(initialSelection);
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState(false);

  const visibleIngredients = useMemo(() => ingredients.filter((item) => item.name.toLowerCase().includes(query.toLowerCase())), [query]);
  const suggestedRecipes = useMemo(() => {
    const ranking = recipes.map((recipe) => ({
      ...recipe,
      matchedCount: recipe.ingredients.filter((id) => selected.includes(id)).length,
    }));
    return ranking
      .filter((recipe) => selected.length === 0 || recipe.matchedCount > 0)
      .sort((a, b) => b.matchedCount - a.matchedCount);
  }, [selected]);

  function toggleIngredient(id: string) {
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    setSearched(false);
  }

  return (
    <div className="ingredient-demo">
      <Card className="ingredient-panel">
        <div className="ingredient-search-wrap">
          <Search size={17} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ingredients..." aria-label="Search ingredients" />
          <span className="search-count">{visibleIngredients.length} items</span>
        </div>
        <div className="ingredient-toolbar"><span>Popular ingredients</span><span><SlidersHorizontal size={13} /> Tap to select</span></div>
        <div className="ingredient-grid">
          {visibleIngredients.map((item) => {
            const isSelected = selected.includes(item.id);
            return (
              <button key={item.id} type="button" className={`ingredient-option ${isSelected ? "is-selected" : ""}`} onClick={() => toggleIngredient(item.id)} aria-pressed={isSelected}>
                <span className="ingredient-check">{isSelected ? <Check size={12} strokeWidth={3} /> : null}</span>
                <span className="ingredient-emoji" aria-hidden="true">{item.emoji}</span>
                <span className="ingredient-name">{item.name}</span>
              </button>
            );
          })}
          {visibleIngredients.length === 0 && <div className="empty-ingredients">No ingredients found. Try another search.</div>}
        </div>
        <div className="ingredient-panel-bottom"><span><strong>{selected.length}</strong> ingredients selected</span><button type="button" onClick={() => { setSelected([]); setSearched(false); }}>Clear all</button></div>
      </Card>

      <Card className="selected-panel">
        <div className="selected-heading"><div><span className="section-kicker">YOUR PANTRY</span><h3>Selected ingredients</h3></div><span className="selected-number">{selected.length.toString().padStart(2, "0")}</span></div>
        <div className="selected-list">
          {selected.length > 0 ? selected.map((id) => {
            const item = ingredients.find((ingredient) => ingredient.id === id);
            if (!item) return null;
            return <div className="selected-row" key={id}><span className="selected-emoji">{item.emoji}</span><span>{item.name}</span><button type="button" onClick={() => toggleIngredient(id)} aria-label={`Remove ${item.name}`}><X size={14} /></button></div>;
          }) : <p className="selected-empty">Choose a few ingredients to get started.</p>}
        </div>
        <div className="selected-action"><Button className="find-recipes-button" onClick={() => setSearched(true)} disabled={selected.length === 0}>Find recipes <ArrowRight size={16} /></Button><p>Good meals start with what you have.</p></div>
      </Card>

      {searched && (
        <div className="recipe-results" aria-live="polite">
          <div className="recipe-results-heading"><div><span className="section-kicker">A LITTLE INSPIRATION</span><h3>Made for your ingredients</h3></div><span>{suggestedRecipes.length} ideas</span></div>
          <div className="recipe-result-grid">
            {suggestedRecipes.map((recipe) => (
              <article className="recipe-card" key={recipe.id}>
                <div className="recipe-card-image"><Image src={recipe.image} alt={recipe.name} fill sizes="(max-width: 700px) 100vw, 30vw" /></div>
                <div className="recipe-card-body"><div className="recipe-card-meta"><span>{recipe.category}</span><span className="match-pill">{recipe.matchedCount} match{recipe.matchedCount === 1 ? "" : "es"}</span></div><h4>{recipe.name}</h4><div className="recipe-details"><span><Clock3 size={13} /> {recipe.time}</span><span><ChefHat size={13} /> {recipe.level}</span></div></div>
              </article>
            ))}
          </div>
          <p className="demo-note">This is a sample of the experience. Download Recipeon for more ideas and step-by-step recipes.</p>
        </div>
      )}
    </div>
  );
}
