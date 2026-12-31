import type { Food } from '../db/types';

/**
 * Consulta um produto pelo código de barras na Open Food Facts
 * (base colaborativa, licença ODbL). Precisa de internet só nesta consulta;
 * o alimento salvo passa a funcionar offline como qualquer outro.
 */
export async function fetchFoodByBarcode(barcode: string): Promise<Omit<Food, 'id'> | null> {
  const code = barcode.replace(/\D/g, '');
  if (code.length < 8 || code.length > 14) return null;
  const response = await fetch(
    `https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_pt,brands,serving_size,serving_quantity,nutriments`,
    { headers: { Accept: 'application/json' } },
  );
  if (!response.ok) return null;
  const data = (await response.json()) as {
    status?: number;
    product?: {
      product_name?: string;
      product_name_pt?: string;
      brands?: string;
      serving_quantity?: number;
      nutriments?: Record<string, number | undefined>;
    };
  };
  if (data.status !== 1 || !data.product) return null;
  const product = data.product;
  const n = product.nutriments ?? {};
  const num = (key: string): number => {
    const value = n[key];
    return typeof value === 'number' && Number.isFinite(value) ? Math.round(value * 10) / 10 : 0;
  };
  const name = (product.product_name_pt || product.product_name || '').trim();
  if (!name) return null;
  const brand = product.brands?.split(',')[0]?.trim();
  const serving = product.serving_quantity && product.serving_quantity > 0 ? product.serving_quantity : 100;
  return {
    name: brand && !name.toLowerCase().includes(brand.toLowerCase()) ? `${name} (${brand})` : name,
    category: 'Meus alimentos',
    per100: {
      kcal: Math.round(num('energy-kcal_100g')),
      carbs: num('carbohydrates_100g'),
      protein: num('proteins_100g'),
      fat: num('fat_100g'),
      fiber: num('fiber_100g'),
      sugar: n['sugars_100g'] != null ? num('sugars_100g') : undefined,
      sodium: n['sodium_100g'] != null ? Math.round(num('sodium_100g') * 1000) : undefined,
    },
    portions: [
      { label: `1 porção (${serving} g)`, grams: serving },
      { label: '1 porção (100 g)', grams: 100 },
    ],
    custom: true,
    barcode: code,
  };
}
