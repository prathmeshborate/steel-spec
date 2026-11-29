// src/data/products.ts
import { IndustrialProduct } from "@/types/product";

export const INDUSTRIAL_PRODUCTS: IndustrialProduct[] = [
  {
    id: "prod-1",
    slug: "stainless-steel-seamless-pipe",
    name: "Stainless Steel Seamless Pipe",
    category: "pipes",
    standard: "ASTM A312 / ASME SA312",
    description:
      "High-pressure, corrosion-resistant seamless austenitic pipes engineered for chemical processing, oil & gas, and pharmaceutical lines.",
    availableGrades: [
      { grade: "SS 304", density: 7.93, pricePerKg: 245 },
      { grade: "SS 316", density: 7.98, pricePerKg: 340 },
    ],
    outerDiametersMm: [21.3, 26.7, 33.4, 48.3, 60.3, 88.9, 114.3, 168.3],
    wallThicknessesMm: [2.11, 2.77, 3.38, 3.91, 5.49, 7.11],
    lengthsMeters: [3, 6, 12],
  },
  {
    id: "prod-2",
    slug: "erw-welded-industrial-pipe",
    name: "ERW Welded Industrial Pipe",
    category: "pipes",
    standard: "ASTM A358 / IS 1239",
    description:
      "Electric Resistance Welded pipes offering tight dimensional tolerances and cost-effective performance for structural and fluid transport.",
    availableGrades: [
      { grade: "SS 304", density: 7.93, pricePerKg: 210 },
      { grade: "SS 316", density: 7.98, pricePerKg: 295 },
      { grade: "Carbon Steel A106", density: 7.85, pricePerKg: 88 },
    ],
    outerDiametersMm: [33.4, 48.3, 60.3, 88.9, 114.3, 219.1],
    wallThicknessesMm: [2.0, 2.77, 3.68, 4.78, 6.35],
    lengthsMeters: [6, 12],
  },
  {
    id: "prod-3",
    slug: "weld-neck-pipe-flange",
    name: "ANSI B16.5 Weld Neck Flange",
    category: "flanges",
    standard: "ASME B16.5 Class 150 / 300",
    description:
      "Forged tapered-hub flanges designed to transfer stress to the pipe, ideal for high-temperature and high-pressure critical piping systems.",
    availableGrades: [
      { grade: "SS 304", density: 7.93, pricePerKg: 280 },
      { grade: "SS 316", density: 7.98, pricePerKg: 385 },
      { grade: "Carbon Steel A106", density: 7.85, pricePerKg: 115 },
    ],
    outerDiametersMm: [60.3, 88.9, 114.3, 168.3, 219.1, 273.0],
    wallThicknessesMm: [11.2, 14.2, 17.5, 22.4], // Flange thickness
  },
  {
    id: "prod-4",
    slug: "hot-rolled-industrial-plate",
    name: "Hot Rolled Industrial Steel Plate",
    category: "plates",
    standard: "ASTM A240 / EN 10028",
    description:
      "Heavy-duty mill-finish plates for pressure vessels, heat exchangers, base plates, and heavy structural fabrication.",
    availableGrades: [
      { grade: "SS 304", density: 7.93, pricePerKg: 230 },
      { grade: "SS 316", density: 7.98, pricePerKg: 325 },
      { grade: "Carbon Steel A106", density: 7.85, pricePerKg: 76 },
    ],
    plateThicknessesMm: [4, 6, 8, 10, 12, 16, 20, 25],
  },
];