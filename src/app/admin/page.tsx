// src/app/admin/page.tsx
"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  IndianRupee,
  Layers,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Scale,
  Trash2,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { formatINR } from "@/lib/calculations";
import { ProductCategory, QuoteItem } from "@/types/product";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface RFQRecord {
  id: string;
  created_at: string;
  quote_ref: string;
  company_name: string;
  contact_person: string;
  delivery_city: string;
  total_weight_kg: number;
  grand_total_inr: number;
  items: QuoteItem[];
  status: string;
}

interface MaterialRate {
  grade: string;
  density: number;
  price_per_kg: number;
  updated_at: string;
}

interface DBProduct {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  standard: string;
  grade_names: string[];
}

const DEMO_ADMIN_PIN = "admin123";

// Helper to parse comma-separated numbers like "21.3, 33.4, 48.3" -> [21.3, 33.4, 48.3]
const parseNumberList = (raw: string): number[] =>
  raw
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => !Number.isNaN(n) && n > 0);

export default function AdminSalesDashboard() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  const [rfqs, setRfqs] = useState<RFQRecord[]>([]);
  const [rates, setRates] = useState<MaterialRate[]>([]);
  const [products, setProducts] = useState<DBProduct[]>([]);
  const [draftRates, setDraftRates] = useState<Record<string, string>>({});
  const [savingGrade, setSavingGrade] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Form 1 State: Add New Material Grade
  const [newGradeName, setNewGradeName] = useState("");
  const [newGradeDensity, setNewGradeDensity] = useState("7.93");
  const [newGradePrice, setNewGradePrice] = useState("");
  const [addingGrade, setAddingGrade] = useState(false);

  // Form 2 State: Add New Product Specification
  const [prodName, setProdName] = useState("");
  const [prodCategory, setProdCategory] = useState<ProductCategory>("pipes");
  const [prodStandard, setProdStandard] = useState("");
  const [prodDescription, setProdDescription] = useState("");
  const [selectedProdGrades, setSelectedProdGrades] = useState<string[]>([]);
  const [odInput, setOdInput] = useState("21.3, 33.4, 48.3, 60.3");
  const [wtInput, setWtInput] = useState("2.77, 3.38, 3.91, 5.49");
  const [lenInput, setLenInput] = useState("6, 12");
  const [plateThkInput, setPlateThkInput] = useState("6, 8, 10, 12, 16, 20");
  const [addingProduct, setAddingProduct] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    const [rfqRes, ratesRes, prodRes] = await Promise.all([
      supabase
        .from("rfq_submissions")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("material_rates").select("*").order("grade"),
      supabase
        .from("products")
        .select("id, slug, name, category, standard, grade_names")
        .order("created_at", { ascending: true }),
    ]);

    if (!rfqRes.error && rfqRes.data) {
      setRfqs(rfqRes.data as RFQRecord[]);
    }

    if (!ratesRes.error && ratesRes.data) {
      const typedRates = ratesRes.data as MaterialRate[];
      setRates(typedRates);
      const initialDrafts: Record<string, string> = {};
      typedRates.forEach((r) => {
        initialDrafts[r.grade] = String(r.price_per_kg);
      });
      setDraftRates(initialDrafts);
      if (selectedProdGrades.length === 0 && typedRates.length > 0) {
        setSelectedProdGrades([typedRates[0].grade]);
      }
    }

    if (!prodRes.error && prodRes.data) {
      setProducts(prodRes.data as DBProduct[]);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (isUnlocked) {
      fetchDashboardData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUnlocked]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === DEMO_ADMIN_PIN) {
      setIsUnlocked(true);
      setPinError("");
    } else {
      setPinError("Invalid passcode. Use demo PIN: admin123");
    }
  };

  // Update Existing Rate
  const handleSaveRate = async (grade: string) => {
    const newPrice = Number(draftRates[grade]);
    if (!newPrice || newPrice <= 0) return;

    setSavingGrade(grade);
    const { error } = await supabase
      .from("material_rates")
      .update({
        price_per_kg: newPrice,
        updated_at: new Date().toISOString(),
      })
      .eq("grade", grade);

    if (!error) {
      setRates((prev) =>
        prev.map((r) =>
          r.grade === grade ? { ...r, price_per_kg: newPrice } : r
        )
      );
    }
    setSavingGrade(null);
  };

  // Create New Material Grade
  const handleAddGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newGradeName.trim();
    const densityNum = Number(newGradeDensity);
    const priceNum = Number(newGradePrice);

    if (!cleanName || !densityNum || !priceNum) return;

    setAddingGrade(true);
    const { error } = await supabase.from("material_rates").insert({
      grade: cleanName,
      density: densityNum,
      price_per_kg: priceNum,
    });

    if (error) {
      alert(`Could not add grade: ${error.message}`);
    } else {
      setNewGradeName("");
      setNewGradePrice("");
      await fetchDashboardData();
    }
    setAddingGrade(false);
  };

  // Toggle Grade Selection for New Product
  const toggleProductGrade = (grade: string) => {
    setSelectedProdGrades((prev) =>
      prev.includes(grade) ? prev.filter((g) => g !== grade) : [...prev, grade]
    );
  };

  // Create New Product Specification
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !prodStandard.trim() || selectedProdGrades.length === 0) {
      alert("Please fill Product Name, Standard, and select at least 1 grade.");
      return;
    }

    const slug = prodName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    setAddingProduct(true);

    const payload = {
      slug,
      name: prodName.trim(),
      category: prodCategory,
      standard: prodStandard.trim(),
      description:
        prodDescription.trim() ||
        `Industrial-grade ${prodName.trim()} manufactured to ${prodStandard.trim()} specifications.`,
      grade_names: selectedProdGrades,
      outer_diameters_mm:
        prodCategory === "pipes" || prodCategory === "flanges"
          ? parseNumberList(odInput)
          : null,
      wall_thicknesses_mm:
        prodCategory === "pipes" || prodCategory === "flanges"
          ? parseNumberList(wtInput)
          : null,
      lengths_meters:
        prodCategory === "pipes" ? parseNumberList(lenInput) : null,
      plate_thicknesses_mm:
        prodCategory === "plates" ? parseNumberList(plateThkInput) : null,
    };

    const { error } = await supabase.from("products").insert(payload);

    if (error) {
      alert(`Could not add product: ${error.message}`);
    } else {
      setProdName("");
      setProdStandard("");
      setProdDescription("");
      await fetchDashboardData();
    }
    setAddingProduct(false);
  };

  // Delete Product from Catalog
  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Remove "${name}" from the live catalog?`)) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (!error) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  // Toggle RFQ Status
  const toggleStatus = async (id: string, currentStatus: string) => {
    const nextStatus =
      currentStatus === "Pending Review" ? "Approved & Sent" : "Pending Review";

    setRfqs((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r))
    );

    await supabase
      .from("rfq_submissions")
      .update({ status: nextStatus })
      .eq("id", id);
  };

  // Password Gate Screen
  if (!isUnlocked) {
    return (
      <div className="mx-auto max-w-md py-12">
        <Card className="border-slate-200 shadow-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-white">
              <Lock className="h-5 w-5 text-orange-400" />
            </div>
            <CardTitle className="text-xl">Sales Desk Authentication</CardTitle>
            <CardDescription>
              Enter manager passcode to manage catalog products, daily steel
              rates, and incoming RFQs.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUnlock} className="space-y-4">
              <div className="space-y-1.5">
                <Input
                  type="password"
                  placeholder="Enter passcode (Demo: admin123)"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                />
                {pinError && (
                  <p className="text-xs font-medium text-red-600">{pinError}</p>
                )}
              </div>
              <Button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800"
              >
                Unlock Sales Dashboard
              </Button>
              <p className="text-center text-xs text-slate-400">
                Portfolio Demo Passcode:{" "}
                <code className="font-mono font-semibold text-slate-600">
                  admin123
                </code>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalPipelineINR = rfqs.reduce(
    (sum, r) => sum + Number(r.grand_total_inr),
    0
  );
  const totalTonnage =
    rfqs.reduce((sum, r) => sum + Number(r.total_weight_kg), 0) / 1000;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Sales Desk &amp; Self-Serve Catalog Manager
          </h1>
          <p className="text-sm text-slate-500">
            Update daily metal rates, launch new industrial products, and
            process customer RFQs without code deployments.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={fetchDashboardData}
          disabled={loading}
          className="gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Sync Database
        </Button>
      </div>

      {/* SECTION 1: Daily Base Steel Rates + Add New Material Grade */}
      <Card className="border-slate-200">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <IndianRupee className="h-5 w-5 text-orange-600" />
            1. Material Grades &amp; Daily Base Rates (₹/kg)
          </CardTitle>
          <CardDescription>
            Edit existing daily rates or add a new alloy grade (e.g., SS 316L,
            Duplex 2205).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Existing Rates Grid */}
          <div className="grid gap-4 sm:grid-cols-3">
            {rates.map((rate) => {
              const isChanged =
                Number(draftRates[rate.grade]) !== Number(rate.price_per_kg);
              return (
                <div
                  key={rate.grade}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      {rate.grade}
                    </span>
                    <Badge variant="outline" className="text-[11px]">
                      ρ {rate.density} g/cm³
                    </Badge>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <div className="relative flex-1">
                      <span className="pointer-events-none absolute left-3 top-2 text-sm text-slate-400">
                        ₹
                      </span>
                      <Input
                        type="number"
                        min={1}
                        value={draftRates[rate.grade] ?? ""}
                        onChange={(e) =>
                          setDraftRates((prev) => ({
                            ...prev,
                            [rate.grade]: e.target.value,
                          }))
                        }
                        className="bg-white pl-7 font-semibold"
                      />
                    </div>
                    <Button
                      size="sm"
                      disabled={!isChanged || savingGrade === rate.grade}
                      onClick={() => handleSaveRate(rate.grade)}
                      className="gap-1.5 bg-orange-600 text-white hover:bg-orange-700"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingGrade === rate.grade ? "..." : "Save"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add New Material Grade Form */}
          <form
            onSubmit={handleAddGrade}
            className="grid items-end gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:grid-cols-4"
          >
            <div className="space-y-1">
              <Label className="text-xs">New Grade Name *</Label>
              <Input
                placeholder="e.g., SS 316L"
                value={newGradeName}
                onChange={(e) => setNewGradeName(e.target.value)}
                className="bg-white"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Density (g/cm³) *</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="7.98"
                value={newGradeDensity}
                onChange={(e) => setNewGradeDensity(e.target.value)}
                className="bg-white"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Base Rate (₹/kg) *</Label>
              <Input
                type="number"
                min={1}
                placeholder="365"
                value={newGradePrice}
                onChange={(e) => setNewGradePrice(e.target.value)}
                className="bg-white"
              />
            </div>
            <Button
              type="submit"
              disabled={addingGrade}
              className="gap-1.5 bg-slate-900 hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              {addingGrade ? "Adding..." : "Add Material Grade"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* SECTION 2: Add New Product Specification + Active Catalog List */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Add Product Form (7 cols) */}
        <Card className="border-slate-200 lg:col-span-7">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Layers className="h-5 w-5 text-orange-600" />
              2. Launch New Product Specification
            </CardTitle>
            <CardDescription>
              Published products appear immediately on the storefront and auto-generate
              a live configurator URL.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs">Product Name *</Label>
                  <Input
                    placeholder="e.g., Slip-On Raised Face Flange"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">ASTM / ASME Standard *</Label>
                  <Input
                    placeholder="e.g., ASME B16.5 Class 150"
                    value={prodStandard}
                    onChange={(e) => setProdStandard(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs">Engineering Category *</Label>
                  <select
                    value={prodCategory}
                    onChange={(e) =>
                      setProdCategory(e.target.value as ProductCategory)
                    }
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                  >
                    <option value="pipes">Pipes (OD × WT × Length)</option>
                    <option value="flanges">Flanges (OD × Thickness)</option>
                    <option value="plates">Steel Plates (Thickness × W × L)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Short Description</Label>
                  <Input
                    placeholder="High-pressure industrial application..."
                    value={prodDescription}
                    onChange={(e) => setProdDescription(e.target.value)}
                  />
                </div>
              </div>

              {/* Select Applicable Grades */}
              <div className="space-y-1.5">
                <Label className="text-xs">Available Material Grades *</Label>
                <div className="flex flex-wrap gap-2">
                  {rates.map((r) => {
                    const active = selectedProdGrades.includes(r.grade);
                    return (
                      <button
                        key={r.grade}
                        type="button"
                        onClick={() => toggleProductGrade(r.grade)}
                        className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? "border-orange-600 bg-orange-50 text-orange-700"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {active ? "✓ " : "+ "}
                        {r.grade}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Category-Specific Dimensions */}
              {(prodCategory === "pipes" || prodCategory === "flanges") && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label className="text-xs">
                      Outer Diameters in mm (comma-separated)
                    </Label>
                    <Input
                      value={odInput}
                      onChange={(e) => setOdInput(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">
                      {prodCategory === "pipes"
                        ? "Wall Thicknesses in mm"
                        : "Flange Thicknesses in mm"}
                    </Label>
                    <Input
                      value={wtInput}
                      onChange={(e) => setWtInput(e.target.value)}
                    />
                  </div>
                  {prodCategory === "pipes" && (
                    <div className="space-y-1 sm:col-span-2">
                      <Label className="text-xs">
                        Standard Lengths in Meters
                      </Label>
                      <Input
                        value={lenInput}
                        onChange={(e) => setLenInput(e.target.value)}
                      />
                    </div>
                  )}
                </div>
              )}

              {prodCategory === "plates" && (
                <div className="space-y-1">
                  <Label className="text-xs">
                    Plate Thicknesses in mm (comma-separated)
                  </Label>
                  <Input
                    value={plateThkInput}
                    onChange={(e) => setPlateThkInput(e.target.value)}
                  />
                </div>
              )}

              <Button
                type="submit"
                disabled={addingProduct}
                className="w-full gap-2 bg-orange-600 text-white hover:bg-orange-700"
              >
                <Plus className="h-4 w-4" />
                {addingProduct
                  ? "Publishing to Catalog..."
                  : "Publish Product to Live Storefront"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Active Catalog List (5 cols) */}
        <Card className="border-slate-200 lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">
              Live Storefront Catalog ({products.length})
            </CardTitle>
            <CardDescription>
              Products currently active for customer configuration.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {products.map((prod) => (
              <div
                key={prod.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-900">
                      {prod.name}
                    </span>
                    <Badge variant="secondary" className="text-[10px] uppercase">
                      {prod.category}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-slate-500">
                    {prod.standard} • {prod.grade_names?.join(", ")}
                  </p>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteProduct(prod.id, prod.name)}
                  className="h-7 w-7 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  title="Remove from catalog"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* SECTION 3: KPI Summary Cards + Incoming RFQs Table */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total RFQ Inquiries</CardDescription>
            <CardTitle className="text-3xl">{rfqs.length}</CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Pipeline Value (Incl. GST)</CardDescription>
            <CardTitle className="text-3xl text-orange-600">
              {formatINR(totalPipelineINR)}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Requested Tonnage</CardDescription>
            <CardTitle className="flex items-center gap-2 text-3xl">
              <Scale className="h-6 w-6 text-slate-400" />
              {totalTonnage.toFixed(2)} MT
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">3. Incoming Customer RFQs</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading RFQ submissions from Supabase...
            </div>
          ) : rfqs.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No RFQs submitted yet.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>Quote Ref</TableHead>
                  <TableHead>Buyer Company</TableHead>
                  <TableHead>Line Items</TableHead>
                  <TableHead className="text-right">Weight</TableHead>
                  <TableHead className="text-right">Total Value</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rfqs.map((rfq) => (
                  <TableRow key={rfq.id}>
                    <TableCell className="font-mono text-xs font-semibold">
                      {rfq.quote_ref}
                      <span className="block font-sans font-normal text-slate-400">
                        {new Date(rfq.created_at).toLocaleDateString("en-IN")}
                      </span>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-1.5 font-medium text-slate-900">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {rfq.company_name}
                      </div>
                      <span className="text-xs text-slate-500">
                        {rfq.contact_person} • {rfq.delivery_city}
                      </span>
                    </TableCell>

                    <TableCell>
                      <div className="space-y-1 text-xs">
                        {rfq.items?.map((item, idx) => (
                          <div key={idx} className="text-slate-700">
                            • {item.productName} ({item.grade}) ×{" "}
                            {item.quantity}
                          </div>
                        ))}
                      </div>
                    </TableCell>

                    <TableCell className="text-right text-xs font-medium">
                      {Number(rfq.total_weight_kg).toLocaleString("en-IN")} kg
                    </TableCell>

                    <TableCell className="text-right font-bold text-slate-900">
                      {formatINR(Number(rfq.grand_total_inr))}
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={
                          rfq.status === "Approved & Sent"
                            ? "default"
                            : "secondary"
                        }
                        className={
                          rfq.status === "Approved & Sent"
                            ? "gap-1 bg-emerald-600"
                            : "gap-1"
                        }
                      >
                        {rfq.status === "Approved & Sent" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {rfq.status}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleStatus(rfq.id, rfq.status)}
                        className="text-xs"
                      >
                        {rfq.status === "Pending Review"
                          ? "Mark Approved"
                          : "Reopen"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}