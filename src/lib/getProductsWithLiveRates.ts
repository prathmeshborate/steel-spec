// src/lib/getProductsWithLiveRates.ts
import { INDUSTRIAL_PRODUCTS } from "@/data/products";
import { supabase } from "@/lib/supabase";
import { IndustrialProduct } from "@/types/product";

export async function getProductsWithLiveRates(): Promise<IndustrialProduct[]> {
  const [productsRes, ratesRes] = await Promise.all([
    supabase.from("products").select("*").order("created_at", { ascending: true }),
    supabase.from("material_rates").select("*"),
  ]);

  const rateMap = new Map(
    (ratesRes.data ?? []).map((r) => [
      r.grade,
      { density: Number(r.density), pricePerKg: Number(r.price_per_kg) },
    ])
  );

  if (productsRes.data && productsRes.data.length > 0) {
    return productsRes.data.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      category: row.category,
      standard: row.standard,
      description: row.description,
      availableGrades: (row.grade_names as string[]).map((gradeName) => ({
        grade: gradeName,
        density: rateMap.get(gradeName)?.density ?? 7.93,
        pricePerKg: rateMap.get(gradeName)?.pricePerKg ?? 250,
      })),
      outerDiametersMm: row.outer_diameters_mm?.map(Number),
      wallThicknessesMm: row.wall_thicknesses_mm?.map(Number),
      lengthsMeters: row.lengths_meters?.map(Number),
      plateThicknessesMm: row.plate_thicknesses_mm?.map(Number),
    }));
  }

  return INDUSTRIAL_PRODUCTS.map((product) => ({
    ...product,
    availableGrades: product.availableGrades.map((g) => ({
      ...g,
      pricePerKg: rateMap.get(g.grade)?.pricePerKg ?? g.pricePerKg,
    })),
  }));
}