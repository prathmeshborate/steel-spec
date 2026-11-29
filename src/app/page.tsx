// src/app/page.tsx
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Layers, ShieldCheck } from "lucide-react";
import { INDUSTRIAL_PRODUCTS } from "@/data/products";
import { formatINR } from "@/lib/calculations";
import { CatalogFilters } from "@/components/CatalogFilters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getProductsWithLiveRates } from "@/lib/getProductsWithLiveRates";

interface HomePageProps {
  searchParams: Promise<{
    category?: string;
    grade?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  // In Next.js 15/16, searchParams is a Promise that we await
  
  const resolvedParams = await searchParams;
  const selectedCategory = resolvedParams.category || "all";
  const selectedGrade = resolvedParams.grade || "";
  const products = await getProductsWithLiveRates();
  const allGradeNames = Array.from(
  new Set(products.flatMap((p) => p.availableGrades.map((g) => g.grade)))
);
  // Filter products on the server based on URL query parameters
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;

    const matchesGrade =
      !selectedGrade ||
      product.availableGrades.some((g) => g.grade === selectedGrade);

    return matchesCategory && matchesGrade;
  });

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-slate-900 px-6 py-10 text-white shadow-md sm:px-10">
        <div className="max-w-2xl space-y-3">
          <Badge className="bg-orange-600/20 text-orange-300 hover:bg-orange-600/20">
            Instant B2B Engineering &amp; RFQ Portal
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Configure Industrial Metals &amp; Generate Instant Quotes
          </h1>
          <p className="text-sm text-slate-300 sm:text-base">
            Select ASTM/ASME grades, customize dimensions, calculate live
            theoretical weights, and download official bulk estimates in seconds.
          </p>
        </div>
      </section>

      {/* URL-Synced Filter Bar */}
      <Suspense fallback={<div className="h-16 rounded-xl bg-white p-4" />}>
        <CatalogFilters availableGrades={allGradeNames} />
      </Suspense>

      {/* Results Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">
          Available Specifications ({filteredProducts.length})
        </h2>
        <span className="text-xs text-slate-500">
          Rates updated daily • Ex-Warehouse Mumbai
        </span>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-medium text-slate-700">
            No products match your selected grade and category combination.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clicking &ldquo;Reset&rdquo; above to view all industrial grades.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {filteredProducts.map((product) => {
            // Find lowest base price per kg to show "Starting from ₹X/kg"
            const startingPrice = Math.min(
              ...product.availableGrades.map((g) => g.pricePerKg)
            );

            return (
              <Card
                key={product.id}
                className="flex flex-col justify-between border-slate-200 transition-shadow hover:shadow-md"
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant="secondary"
                      className="uppercase tracking-wider text-slate-700"
                    >
                      {product.category}
                    </Badge>
                    <span className="flex items-center gap-1 text-xs font-medium text-slate-500">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      {product.standard}
                    </span>
                  </div>
                  <CardTitle className="pt-2 text-xl text-slate-900">
                    {product.name}
                  </CardTitle>
                  <CardDescription className="line-clamp-2 text-slate-600">
                    {product.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Available Grades Pills */}
                  <div>
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Layers className="h-3.5 w-3.5" />
                      Available Material Grades:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {product.availableGrades.map((g) => (
                        <Badge
                          key={g.grade}
                          variant="outline"
                          className="border-slate-300 bg-slate-50 text-xs font-medium text-slate-700"
                        >
                          {g.grade} ({formatINR(g.pricePerKg)}/kg)
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="flex items-center justify-between border-t bg-slate-50/70 pt-4">
                  <div>
                    <span className="block text-[11px] uppercase text-slate-400">
                      Base Rate From
                    </span>
                    <span className="text-lg font-bold text-slate-900">
                      {formatINR(startingPrice)}
                      <span className="text-xs font-normal text-slate-500">
                        /kg
                      </span>
                    </span>
                  </div>

                  <Link href={`/configure/${product.slug}`}>
                    <Button className="gap-2 bg-slate-900 hover:bg-slate-800">
                      Configure &amp; Price
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}