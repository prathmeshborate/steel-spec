// src/components/ConfiguratorWorkbench.tsx
"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calculator,
  CheckCircle2,
  FilePlus2,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { IndustrialProduct, MaterialGrade } from "@/types/product";
import { calculateProductEstimate, formatINR } from "@/lib/calculations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useQuoteStore } from "@/store/useQuoteStore";

interface ConfiguratorWorkbenchProps {
  product: IndustrialProduct;
}

export function ConfiguratorWorkbench({ product }: ConfiguratorWorkbenchProps) {
  // 1. Interactive Configuration States (initialized with smart defaults)
  const [selectedGrade, setSelectedGrade] = useState<MaterialGrade>(
    product.availableGrades[0].grade
  );
  const [outerDiameter, setOuterDiameter] = useState<number>(
    product.outerDiametersMm?.[2] ?? product.outerDiametersMm?.[0] ?? 60.3
  );
  const [wallThickness, setWallThickness] = useState<number>(
    product.wallThicknessesMm?.[1] ?? product.wallThicknessesMm?.[0] ?? 3.91
  );
  const [lengthMeters, setLengthMeters] = useState<number>(
    product.lengthsMeters?.[1] ?? product.lengthsMeters?.[0] ?? 6
  );
  const [plateThickness, setPlateThickness] = useState<number>(
    product.plateThicknessesMm?.[2] ?? product.plateThicknessesMm?.[0] ?? 10
  );
  const [plateWidthMm, setPlateWidthMm] = useState<number>(1250);
  const [plateLengthMm, setPlateLengthMm] = useState<number>(2500);
  const [quantity, setQuantity] = useState<number>(10);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);
  const addItem = useQuoteStore((state) => state.addItem);

  // Find full grade object (density + pricePerKg)
  const activeGradeOption = useMemo(() => {
    return (
      product.availableGrades.find((g) => g.grade === selectedGrade) ||
      product.availableGrades[0]
    );
  }, [product.availableGrades, selectedGrade]);

  // 2. Live Derived Math Calculation (recomputes automatically when any input changes)
  const estimate = useMemo(() => {
    return calculateProductEstimate({
      category: product.category,
      gradeOption: activeGradeOption,
      quantity,
      outerDiameterMm: outerDiameter,
      wallThicknessMm: wallThickness,
      lengthMeters,
      plateThicknessMm: plateThickness,
      plateWidthMm,
      plateLengthMm,
    });
  }, [
    product.category,
    activeGradeOption,
    quantity,
    outerDiameter,
    wallThickness,
    lengthMeters,
    plateThickness,
    plateWidthMm,
    plateLengthMm,
  ]);

  // Placeholder click handler (we will wire this to Zustand on Day 6!)
  const handleAddToQuote = () => {
  addItem({
    id: crypto.randomUUID(),
    productId: product.id,
    productName: product.name,
    standard: product.standard,
    grade: selectedGrade,
    specificationsSummary: estimate.specificationsSummary,
    unitWeightKg: estimate.unitWeightKg,
    quantity,
    totalWeightKg: estimate.totalWeightKg,
    pricePerKg: activeGradeOption.pricePerKg,
    estimatedTotalINR: estimate.finalEstimatedINR,
  });

  setAddedFeedback(true);
  setTimeout(() => setAddedFeedback(false), 2000);
};

  return (
    <div className="space-y-6">
      {/* Breadcrumb Back Link */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Product Catalog
        </Link>
      </div>

      {/* Product Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge className="bg-slate-900 uppercase tracking-wider">
              {product.category}
            </Badge>
            <span className="flex items-center gap-1 text-xs font-medium text-slate-600">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              {product.standard}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {product.name}
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            {product.description}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-right">
          <span className="block text-[11px] uppercase tracking-wider text-slate-400">
            Active Material Rate ({selectedGrade})
          </span>
          <span className="text-lg font-bold text-slate-900">
            {formatINR(activeGradeOption.pricePerKg)}
            <span className="text-xs font-normal text-slate-500"> / kg</span>
          </span>
        </div>
      </div>

      {/* Main Two-Column Workbench */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN (7 cols): Specification Controls */}
        <Card className="border-slate-200 lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calculator className="h-5 w-5 text-orange-600" />
              1. Configure Technical Specifications
            </CardTitle>
            <CardDescription>
              Customize grade, dimensions, and quantity. Weight &amp; bulk
              pricing update instantaneously.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Material Grade Selector (Pills) */}
            <div className="space-y-2.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Select Material Grade
              </Label>
              <div className="grid gap-3 sm:grid-cols-3">
                {product.availableGrades.map((g) => {
                  const isActive = g.grade === selectedGrade;
                  return (
                    <button
                      key={g.grade}
                      type="button"
                      onClick={() => setSelectedGrade(g.grade)}
                      className={`rounded-lg border p-3 text-left transition-all ${
                        isActive
                          ? "border-orange-600 bg-orange-50/60 ring-1 ring-orange-600"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="font-semibold text-slate-900">
                        {g.grade}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {formatINR(g.pricePerKg)}/kg • ρ {g.density}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <Separator />

            {/* Conditional Dimension Inputs based on Category */}
            {(product.category === "pipes" ||
              product.category === "flanges") && (
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Outer Diameter */}
                <div className="space-y-2">
                  <Label htmlFor="od-select">Outer Diameter (OD in mm)</Label>
                  <Select
                    value={String(outerDiameter)}
                    onValueChange={(val) => val && setOuterDiameter(Number(val))}
                  >
                    <SelectTrigger id="od-select" className="w-full">
                      <SelectValue placeholder="Select OD" />
                    </SelectTrigger>
                    <SelectContent>
                      {product.outerDiametersMm?.map((od) => (
                        <SelectItem key={od} value={String(od)}>
                          {od} mm ({(od / 25.4).toFixed(2)}&quot; NB approx)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Wall / Flange Thickness */}
                <div className="space-y-2">
                  <Label htmlFor="wt-select">
                    {product.category === "pipes"
                      ? "Wall Thickness (WT in mm)"
                      : "Flange Thickness (mm)"}
                  </Label>
                  <Select
                    value={String(wallThickness)}
                    onValueChange={(val) => val && setWallThickness(Number(val))}
                  >
                    <SelectTrigger id="wt-select" className="w-full">
                      <SelectValue placeholder="Select Thickness" />
                    </SelectTrigger>
                    <SelectContent>
                      {product.wallThicknessesMm?.map((wt) => (
                        <SelectItem key={wt} value={String(wt)}>
                          {wt} mm
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Pipe Length (Pipes only) */}
                {product.category === "pipes" && product.lengthsMeters && (
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="len-select">Standard Pipe Length</Label>
                    <Select
                      value={String(lengthMeters)}
                      onValueChange={(val) =>
                        val && setLengthMeters(Number(val))
                      }
                    >
                      <SelectTrigger id="len-select" className="w-full">
                        <SelectValue placeholder="Select Length" />
                      </SelectTrigger>
                      <SelectContent>
                        {product.lengthsMeters.map((len) => (
                          <SelectItem key={len} value={String(len)}>
                            {len} Meters ({(len * 3.281).toFixed(1)} ft)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            )}

            {/* Plate Dimensions (Plates only) */}
            {product.category === "plates" && (
              <div className="grid gap-5 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="plate-thk">Plate Thickness (mm)</Label>
                  <Select
                    value={String(plateThickness)}
                    onValueChange={(val) =>
                      val && setPlateThickness(Number(val))
                    }
                  >
                    <SelectTrigger id="plate-thk" className="w-full">
                      <SelectValue placeholder="Thickness" />
                    </SelectTrigger>
                    <SelectContent>
                      {product.plateThicknessesMm?.map((thk) => (
                        <SelectItem key={thk} value={String(thk)}>
                          {thk} mm
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="plate-width">Width (mm)</Label>
                  <Input
                    id="plate-width"
                    type="number"
                    min={100}
                    max={3000}
                    value={plateWidthMm}
                    onChange={(e) =>
                      setPlateWidthMm(Math.max(100, Number(e.target.value)))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="plate-length">Length (mm)</Label>
                  <Input
                    id="plate-length"
                    type="number"
                    min={100}
                    max={12000}
                    value={plateLengthMm}
                    onChange={(e) =>
                      setPlateLengthMm(Math.max(100, Number(e.target.value)))
                    }
                  />
                </div>
              </div>
            )}

            <Separator />

            {/* Order Quantity Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="qty-input" className="font-semibold">
                  Order Quantity (Pieces / Lengths)
                </Label>
                <span className="text-xs text-slate-500">
                  Orders &ge; 500 kg get 5% off • &ge; 2,000 kg get 10% off
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Input
                  id="qty-input"
                  type="number"
                  min={1}
                  max={10000}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="max-w-[180px] text-base font-semibold"
                />
                {/* Quick Quantity Presets */}
                <div className="flex gap-1.5">
                  {[10, 25, 50, 100].map((preset) => (
                    <Button
                      key={preset}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setQuantity(preset)}
                      className="text-xs"
                    >
                      {preset} pcs
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* RIGHT COLUMN (5 cols): Live Engineering Summary Card */}
        <div className="lg:col-span-5">
          <Card className="sticky top-24 border-slate-900 bg-slate-900 text-white shadow-lg">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Scale className="h-5 w-5 text-orange-400" />
                  Live Engineering Estimate
                </CardTitle>
                {estimate.discountPercentage > 0 && (
                  <Badge className="gap-1 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/20">
                    <Sparkles className="h-3 w-3" />
                    {estimate.discountPercentage}% Bulk Tier
                  </Badge>
                )}
              </div>
              <CardDescription className="text-slate-400">
                {estimate.specificationsSummary}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              {/* Weight Breakdown Box */}
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-800/80 p-4">
                <div>
                  <span className="block text-xs text-slate-400">
                    Unit Weight
                  </span>
                  <span className="text-xl font-bold text-white">
                    {estimate.unitWeightKg.toLocaleString("en-IN")} kg
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-400">
                    Total Order Weight
                  </span>
                  <span className="text-xl font-bold text-orange-400">
                    {estimate.totalWeightKg.toLocaleString("en-IN")} kg
                  </span>
                </div>
              </div>

              {/* Line-by-Line Price Breakdown */}
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-300">
                  <span>
                    Base Material ({estimate.totalWeightKg} kg ×{" "}
                    {formatINR(activeGradeOption.pricePerKg)})
                  </span>
                  <span>{formatINR(estimate.baseSubtotalINR)}</span>
                </div>

                {estimate.discountPercentage > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>
                      Bulk Volume Discount ({estimate.discountPercentage}%)
                    </span>
                    <span>- {formatINR(estimate.discountAmountINR)}</span>
                  </div>
                )}

                <Separator className="bg-slate-700" />

                <div className="flex items-baseline justify-between pt-1">
                  <div>
                    <span className="block text-base font-semibold text-white">
                      Estimated Ex-Works Total
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Excluding 18% GST &amp; Freight
                    </span>
                  </div>
                  <span className="text-2xl font-bold text-white">
                    {formatINR(estimate.finalEstimatedINR)}
                  </span>
                </div>
              </div>

              {/* Add to Quote CTA */}
              <Button
                onClick={handleAddToQuote}
                size="lg"
                className="w-full gap-2 bg-orange-600 font-semibold text-white hover:bg-orange-700"
              >
                {addedFeedback ? (
                  <>
                    <CheckCircle2 className="h-5 w-5" />
                    Added to Quote List!
                  </>
                ) : (
                  <>
                    <FilePlus2 className="h-5 w-5" />
                    Add to Quote Request
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}