// src/lib/calculations.ts
import { GradeOption, ProductCategory } from "@/types/product";

export interface ConfigurationInputs {
  category: ProductCategory;
  gradeOption: GradeOption;
  quantity: number;
  // Pipe & Flange dimensions
  outerDiameterMm?: number;
  wallThicknessMm?: number;
  lengthMeters?: number;
  // Plate dimensions
  plateThicknessMm?: number;
  plateWidthMm?: number;
  plateLengthMm?: number;
}

export interface CalculationResult {
  unitWeightKg: number;
  totalWeightKg: number;
  baseSubtotalINR: number;
  discountPercentage: number;
  discountAmountINR: number;
  finalEstimatedINR: number;
  specificationsSummary: string;
}

// Helper to round cleanly to 2 decimal places
const round2 = (num: number): number => Math.round(num * 100) / 100;

export function calculateProductEstimate(
  inputs: ConfigurationInputs
): CalculationResult {
  const { category, gradeOption, quantity } = inputs;
  const safeQty = Math.max(1, quantity);
  let unitWeightKg = 0;
  let specificationsSummary = "";

  if (category === "pipes") {
    const od = inputs.outerDiameterMm || 60.3;
    const wt = inputs.wallThicknessMm || 3.91;
    const len = inputs.lengthMeters || 6;

    // Prevent invalid negative inner diameter if someone selects huge thickness on tiny pipe
    const effectiveWt = Math.min(wt, od / 2.2);

    // Formula: (OD - WT) * WT * PI * (Density / 1000) * Length
    const weightPerMeter =
      (od - effectiveWt) * effectiveWt * Math.PI * (gradeOption.density / 1000);
    unitWeightKg = weightPerMeter * len;

    specificationsSummary = `OD: ${od}mm | WT: ${effectiveWt}mm | Length: ${len}m`;
  } else if (category === "flanges") {
    const od = inputs.outerDiameterMm || 114.3;
    const thickness = inputs.wallThicknessMm || 14.2;
    // Approximate flange outer flange diameter ~1.8x pipe OD, bore = pipe OD
    const flangeOuterRadiusCm = (od * 1.8) / 20;
    const boreRadiusCm = od / 20;
    const thicknessCm = thickness / 10;

    const volumeCm3 =
      Math.PI *
      (Math.pow(flangeOuterRadiusCm, 2) - Math.pow(boreRadiusCm, 2)) *
      thicknessCm;

    unitWeightKg = (volumeCm3 * gradeOption.density) / 1000;
    specificationsSummary = `Pipe Size OD: ${od}mm | Flange Thickness: ${thickness}mm`;
  } else if (category === "plates") {
    const thickness = inputs.plateThicknessMm || 10;
    const widthMm = inputs.plateWidthMm || 1250; // Standard 1.25m width
    const lengthMm = inputs.plateLengthMm || 2500; // Standard 2.5m length

    // Area in m² * thickness in mm * density (g/cm³) = kg
    const areaSqMeters = (widthMm / 1000) * (lengthMm / 1000);
    unitWeightKg = areaSqMeters * thickness * gradeOption.density;

    specificationsSummary = `${widthMm}mm × ${lengthMm}mm × ${thickness}mm Thk`;
  }

  unitWeightKg = round2(unitWeightKg);
  const totalWeightKg = round2(unitWeightKg * safeQty);
  const baseSubtotalINR = round2(totalWeightKg * gradeOption.pricePerKg);

  // B2B Bulk Volume Discount Logic
  let discountPercentage = 0;
  if (totalWeightKg >= 2000) {
    discountPercentage = 10;
  } else if (totalWeightKg >= 500) {
    discountPercentage = 5;
  }

  const discountAmountINR = round2(
    (baseSubtotalINR * discountPercentage) / 100
  );
  const finalEstimatedINR = round2(baseSubtotalINR - discountAmountINR);

  return {
    unitWeightKg,
    totalWeightKg,
    baseSubtotalINR,
    discountPercentage,
    discountAmountINR,
    finalEstimatedINR,
    specificationsSummary,
  };
}

// Helper for Indian Rupee formatting (e.g., ₹1,81,250)
export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}