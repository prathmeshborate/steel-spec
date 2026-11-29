// src/types/product.ts

export type ProductCategory = "pipes" | "flanges" | "plates";

export type MaterialGrade = string;

export interface GradeOption {
  grade: MaterialGrade;
  density: number; // in g/cm³ (e.g., 7.93 for SS 304, 7.98 for SS 316)
  pricePerKg: number; // Base price in INR (₹)
}

export interface IndustrialProduct {
  id: string;
  slug: string; // URL-friendly name, e.g., "ss-seamless-pipe"
  name: string;
  category: ProductCategory;
  standard: string; // e.g., "ASTM A312 / ASME SA312"
  description: string;
  availableGrades: GradeOption[];
  // Available dimensions for the buyer to pick from
  outerDiametersMm?: number[]; // Used for pipes & flanges
  wallThicknessesMm?: number[]; // Used for pipes
  lengthsMeters?: number[]; // Used for pipes (e.g., 3m, 6m)
  plateThicknessesMm?: number[]; // Used for plates
}

// This represents a single configured item inside the buyer's Quote Cart
export interface QuoteItem {
  id: string; // Unique ID for this cart entry
  productId: string;
  productName: string;
  standard: string;
  grade: MaterialGrade;
  specificationsSummary: string; // e.g., "OD: 60.3mm | WT: 3.91mm | Length: 6m"
  unitWeightKg: number;
  quantity: number;
  totalWeightKg: number;
  pricePerKg: number;
  estimatedTotalINR: number;
}