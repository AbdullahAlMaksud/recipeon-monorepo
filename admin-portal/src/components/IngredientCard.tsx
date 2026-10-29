'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Carrot, Edit, Star } from 'lucide-react';
import type { Ingredient } from '@/lib/types';
import { resolveImageUrl } from '@/lib/image';

export const CATEGORY_I18N_KEYS: Record<string, string> = {
  all: 'all-ingredients',
  vegetable: 'category-vegetable',
  protein: 'category-protein-meat',
  spice: 'category-spice',
  dairy: 'category-dairy',
  grain: 'category-grain-rice',
  oil: 'category-oil-ghee',
  oil_fat: 'category-oil-ghee',
  fruit: 'category-fruit',
  staple: 'category-staple',
  other: 'category-other',
};

export interface IngredientCardProps {
  ingredient: Ingredient;
  onClick?: () => void;
  onEdit?: (ingredient: Ingredient) => void;
  className?: string;
  showStapleChip?: boolean;
}

export function IngredientCard({
  ingredient,
  onClick,
  onEdit,
  className = '',
  showStapleChip = true,
}: IngredientCardProps) {
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language === 'en';
  const [imgError, setImgError] = useState(false);

  const isStaple =
    ingredient.staple !== undefined
      ? Boolean(ingredient.staple)
      : ingredient.category === 'staple';

  const catName = ingredient.category
    ? CATEGORY_I18N_KEYS[ingredient.category]
      ? t(CATEGORY_I18N_KEYS[ingredient.category] as any)
      : ingredient.category
    : '';

  const primaryName =
    isEnglish && ingredient.nameEn ? ingredient.nameEn : ingredient.nameBn;
  const secondaryName = isEnglish ? ingredient.nameBn : ingredient.nameEn;

  const handleCardClick = () => {
    if (onClick) {
      onClick();
    } else if (onEdit) {
      onEdit(ingredient);
    }
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onEdit) {
      onEdit(ingredient);
    } else if (onClick) {
      onClick();
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={`group relative flex flex-col justify-between rounded-xl border border-border/70 bg-card hover:border-primary/40 hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden ${className}`}
    >
      {/* Top Overlay: Staple Chip and Circular Action Button */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between pointer-events-none">
        {showStapleChip && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium shadow-2xs backdrop-blur-xs transition-colors ${
              isStaple
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 font-semibold'
                : 'bg-background/80 text-muted-foreground/80 border border-border/60'
            }`}
          >
            {isStaple && <Star className="size-2.5 fill-amber-400 text-amber-500" />}
            <span>{isStaple ? t('staple') : isEnglish ? 'Regular' : 'সাধারণ'}</span>
          </span>
        )}

        {/* Circular Action Button */}
        <button
          type="button"
          onClick={handleEditClick}
          className="pointer-events-auto ml-auto size-7 rounded-full border border-primary/20 bg-background/95 text-primary shadow-2xs hover:bg-primary hover:text-primary-foreground hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
          title={t('edit')}
        >
          <Edit className="size-3" />
        </button>
      </div>

      {/* Borderless Top Section: Image */}
      <div className="relative flex h-28 w-full items-center justify-center pt-8 pb-2 px-3 overflow-hidden bg-transparent">
        {ingredient.image && !imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={resolveImageUrl(ingredient.image)}
            alt={primaryName}
            onError={() => setImgError(true)}
            className="h-full w-full object-contain drop-shadow-xs transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground/40 transition-transform duration-300 group-hover:scale-105">
            <Carrot className="size-10" />
          </div>
        )}
      </div>

      {/* Details Section */}
      <div className="px-3 pb-3 pt-1 flex-1 flex flex-col justify-between">
        {/* Name */}
        <div>
          <h4
            className="font-semibold text-xs sm:text-sm text-foreground line-clamp-2 leading-snug group-hover:text-primary transition-colors"
            title={primaryName}
          >
            {primaryName}
          </h4>
          {secondaryName && (
            <p className="text-[11px] text-muted-foreground truncate mt-0.5" title={secondaryName}>
              {secondaryName}
            </p>
          )}
        </div>

        {/* Bottom row: Category on one side */}
        <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-border/40">
          <span className="inline-flex items-center rounded-md bg-muted/60 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground capitalize truncate">
            {catName}
          </span>
          {ingredient.slug && (
            <span
              className="text-[10px] font-mono text-muted-foreground/60 truncate max-w-[70px]"
              title={ingredient.slug}
            >
              {ingredient.slug}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default IngredientCard;
