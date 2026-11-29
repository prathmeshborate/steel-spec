// src/components/CatalogFilters.tsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";

const CATEGORIES = [
  { label: "All Products", value: "all" },
  { label: "Seamless & Welded Pipes", value: "pipes" },
  { label: "Industrial Flanges", value: "flanges" },
  { label: "Steel Plates", value: "plates" },
];

const GRADES = ["SS 304", "SS 316", "Carbon Steel A106"];
interface CatalogFiltersProps {
  availableGrades?: string[];
}
export function CatalogFilters({
  availableGrades = ["SS 304", "SS 316", "Carbon Steel A106"],
}: CatalogFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") || "all";
  const activeGrade = searchParams.get("grade") || "";

  // Helper to update URL query parameters cleanly
  const updateFilter = (key: "category" | "grade", value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (!value || value === "all" || params.get(key) === value) {
      params.delete(key); // Clicking an active grade toggles it off
    } else {
      params.set(key, value);
    }

    const queryString = params.toString();
    router.push(queryString ? `/?${queryString}` : "/", { scroll: false });
  };

  const resetFilters = () => {
    router.push("/", { scroll: false });
  };

  const hasActiveFilters = activeCategory !== "all" || activeGrade !== "";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Category:
          </span>
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.value;
            return (
              <Button
                key={cat.value}
                size="sm"
                variant={isSelected ? "default" : "outline"}
                onClick={() => updateFilter("category", cat.value)}
                className={
                  isSelected
                    ? "bg-slate-900 text-white hover:bg-slate-800"
                    : "border-slate-200 text-slate-600 hover:bg-slate-100"
                }
              >
                {cat.label}
              </Button>
            );
          })}
        </div>

        {/* Material Grade Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Grade:
          </span>
          {availableGrades.map((grade) => {
            const isSelected = activeGrade === grade;
            return (
              <Button
                key={grade}
                size="sm"
                variant={isSelected ? "default" : "outline"}
                onClick={() => updateFilter("grade", grade)}
                className={
                  isSelected
                    ? "bg-orange-600 text-white hover:bg-orange-700"
                    : "border-slate-200 text-slate-600 hover:bg-slate-100"
                }
              >
                {grade}
              </Button>
            );
          })}

          {hasActiveFilters && (
            <Button
              size="sm"
              variant="ghost"
              onClick={resetFilters}
              className="gap-1 text-slate-500 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}