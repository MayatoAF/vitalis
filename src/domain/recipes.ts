import type { Food, MealItem, Nutrition100 } from '../db/types';

export interface RecipeResult {
  per100: Nutrition100;
  perServing: Nutrition100 & { grams: number };
  totalGrams: number;
}

/** Macros de uma receita: soma os ingredientes e divide pelo rendimento. */
export function recipeNutrition(items: MealItem[], servings: number): RecipeResult {
  const totalGrams = items.reduce((acc, item) => acc + item.grams, 0);
  const sum = (key: 'kcal' | 'carbs' | 'protein' | 'fat' | 'fiber' | 'sugar' | 'sodium') =>
    items.reduce((acc, item) => acc + (item[key] ?? 0), 0);
  const totals = {
    kcal: sum('kcal'),
    carbs: sum('carbs'),
    protein: sum('protein'),
    fat: sum('fat'),
    fiber: sum('fiber'),
    sugar: sum('sugar'),
    sodium: sum('sodium'),
  };
  const safeServings = Math.max(1, servings);
  const per100: Nutrition100 = {
    kcal: totalGrams ? Math.round((totals.kcal / totalGrams) * 100) : 0,
    carbs: totalGrams ? Math.round((totals.carbs / totalGrams) * 1000) / 10 : 0,
    protein: totalGrams ? Math.round((totals.protein / totalGrams) * 1000) / 10 : 0,
    fat: totalGrams ? Math.round((totals.fat / totalGrams) * 1000) / 10 : 0,
    fiber: totalGrams ? Math.round((totals.fiber / totalGrams) * 1000) / 10 : 0,
    ...(totals.sugar > 0 && totalGrams ? { sugar: Math.round((totals.sugar / totalGrams) * 1000) / 10 } : {}),
    ...(totals.sodium > 0 && totalGrams ? { sodium: Math.round((totals.sodium / totalGrams) * 100) } : {}),
  };
  return {
    per100,
    perServing: {
      grams: Math.round(totalGrams / safeServings),
      kcal: Math.round(totals.kcal / safeServings),
      carbs: Math.round((totals.carbs / safeServings) * 10) / 10,
      protein: Math.round((totals.protein / safeServings) * 10) / 10,
      fat: Math.round((totals.fat / safeServings) * 10) / 10,
      fiber: Math.round((totals.fiber / safeServings) * 10) / 10,
    },
    totalGrams,
  };
}

/** Transforma a receita num alimento da base (porção = 1 fatia/unidade). */
export function recipeToFood(name: string, items: MealItem[], servings: number): Omit<Food, 'id'> {
  const result = recipeNutrition(items, servings);
  return {
    name,
    category: 'Meus alimentos',
    per100: result.per100,
    portions: [
      { label: `1 porção (${result.perServing.grams} g)`, grams: result.perServing.grams },
      { label: '1 porção (100 g)', grams: 100 },
    ],
    custom: true,
    recipe: { items, servings, totalGrams: result.totalGrams },
  };
}
