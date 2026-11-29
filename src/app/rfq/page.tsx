// src/app/rfq/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  FileDown,
  PackageOpen,
  Trash2,
} from "lucide-react";
import { useQuoteStore } from "@/store/useQuoteStore";
import { formatINR } from "@/lib/calculations";
import { rfqFormSchema, RFQFormData } from "@/schemas/rfqSchema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { pdf } from "@react-pdf/renderer";
import { Download } from "lucide-react"; // (add Download alongside ArrowLeft, Building2, etc.)
import { QuotePDFDocument } from "@/components/pdf/QuotePDFDocument";

export default function RFQCheckoutPage() {
  const { items, removeItem } = useQuoteStore();
  const [mounted, setMounted] = useState(false);
  const [submittedQuote, setSubmittedQuote] = useState<{
    quoteRef: string;
    buyer: RFQFormData;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RFQFormData>({
    resolver: zodResolver(rfqFormSchema),
    defaultValues: {
      companyName: "",
      contactPerson: "",
      workEmail: "",
      phone: "",
      gstin: "",
      deliveryCity: "",
      notes: "",
    },
  });

  // Calculate Totals + 18% GST
  const subtotalINR = items.reduce((sum, item) => sum + item.estimatedTotalINR, 0);
  const gstAmountINR = Math.round(subtotalINR * 0.18);
  const grandTotalWithGST = subtotalINR + gstAmountINR;
  const totalWeightKg = items.reduce((sum, item) => sum + item.totalWeightKg, 0);

  const onSubmit = async (data: RFQFormData) => {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const quoteRef = `RFQ-${new Date().getFullYear()}-${randomNum}`;
  const cleanGstin = data.gstin.toUpperCase();

  const { error } = await supabase.from("rfq_submissions").insert({
    quote_ref: quoteRef,
    company_name: data.companyName,
    contact_person: data.contactPerson,
    work_email: data.workEmail,
    phone: data.phone,
    gstin: cleanGstin || null,
    delivery_city: data.deliveryCity,
    notes: data.notes || null,
    total_weight_kg: totalWeightKg,
    grand_total_inr: grandTotalWithGST,
    items: items,
  });

  if (error) {
    console.error("Failed to save RFQ:", error.message);
    alert("Could not save quote to database. Check your Supabase keys.");
    return;
  }

  setSubmittedQuote({
    quoteRef,
    buyer: {
      ...data,
      gstin: cleanGstin,
    },
  });
};

  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

    const handleDownloadPDF = async () => {
        if (!submittedQuote) return;
        setIsGeneratingPdf(true);

        try {
            const dateStr = new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
            });

            const blob = await pdf(
                <QuotePDFDocument
                    quoteRef={submittedQuote.quoteRef}
                    dateStr={dateStr}
                    buyer={submittedQuote.buyer}
                    items={items}
                    subtotalINR={subtotalINR}
                    gstAmountINR={gstAmountINR}
                    grandTotalWithGST={grandTotalWithGST}
                    totalWeightKg={totalWeightKg}
                />
            ).toBlob();

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${submittedQuote.quoteRef}-${submittedQuote.buyer.companyName.replace(/\s+/g, "_")}.pdf`;
            link.click();
            URL.revokeObjectURL(url);
        } finally {
            setIsGeneratingPdf(false);
        }
    };

  if (!mounted) {
    return null;
  }

  // Empty State if user visits /rfq with 0 items
  if (items.length === 0 && !submittedQuote) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <PackageOpen className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          No Configured Items in Your Quote List
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Select a pipe, flange, or steel plate from the catalog first to
          generate an official estimate.
        </p>
        <Link href="/" className="mt-6 inline-block">
          <Button className="bg-slate-900 hover:bg-slate-800">
            Browse Product Catalog
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Add More Specifications
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN (7 cols): Buyer Details Form */}
        <div className="lg:col-span-7">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Building2 className="h-5 w-5 text-orange-600" />
                Buyer &amp; Billing Information
              </CardTitle>
              <CardDescription>
                Enter your company details to generate an official itemized B2B
                quotation PDF.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Company Name */}
                  <div className="space-y-1.5">
                    <Label htmlFor="companyName">Company / Firm Name *</Label>
                    <Input
                      id="companyName"
                      placeholder="e.g., Apex Engineering Works"
                      {...register("companyName")}
                    />
                    {errors.companyName && (
                      <p className="text-xs font-medium text-red-600">
                        {errors.companyName.message}
                      </p>
                    )}
                  </div>

                  {/* Contact Person */}
                  <div className="space-y-1.5">
                    <Label htmlFor="contactPerson">Procurement Contact *</Label>
                    <Input
                      id="contactPerson"
                      placeholder="e.g., Rajesh Sharma"
                      {...register("contactPerson")}
                    />
                    {errors.contactPerson && (
                      <p className="text-xs font-medium text-red-600">
                        {errors.contactPerson.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Work Email */}
                  <div className="space-y-1.5">
                    <Label htmlFor="workEmail">Work Email *</Label>
                    <Input
                      id="workEmail"
                      type="email"
                      placeholder="purchase@company.com"
                      {...register("workEmail")}
                    />
                    {errors.workEmail && (
                      <p className="text-xs font-medium text-red-600">
                        {errors.workEmail.message}
                      </p>
                    )}
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <Label htmlFor="phone">Mobile Number (10 digits) *</Label>
                    <Input
                      id="phone"
                      placeholder="9876543210"
                      {...register("phone")}
                    />
                    {errors.phone && (
                      <p className="text-xs font-medium text-red-600">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* GSTIN */}
                  <div className="space-y-1.5">
                    <Label htmlFor="gstin">GSTIN (Optional)</Label>
                    <Input
                      id="gstin"
                      placeholder="27AABCU9603R1ZM"
                      className="uppercase"
                      {...register("gstin")}
                    />
                    {errors.gstin && (
                      <p className="text-xs font-medium text-red-600">
                        {errors.gstin.message}
                      </p>
                    )}
                  </div>

                  {/* Delivery City */}
                  <div className="space-y-1.5">
                    <Label htmlFor="deliveryCity">Delivery City / Location *</Label>
                    <Input
                      id="deliveryCity"
                      placeholder="e.g., Navi Mumbai, Maharashtra"
                      {...register("deliveryCity")}
                    />
                    {errors.deliveryCity && (
                      <p className="text-xs font-medium text-red-600">
                        {errors.deliveryCity.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Additional Technical Notes */}
                <div className="space-y-1.5">
                  <Label htmlFor="notes">
                    Inspection / Mill Test Certificate (MTC) Notes (Optional)
                  </Label>
                  <Input
                    id="notes"
                    placeholder="e.g., EN 10204 3.1 MTC required with dispatch"
                    {...register("notes")}
                  />
                  {errors.notes && (
                    <p className="text-xs font-medium text-red-600">
                      {errors.notes.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full gap-2 bg-orange-600 font-semibold text-white hover:bg-orange-700"
                >
                  <FileDown className="h-5 w-5" />
                  Generate Official Estimate ({formatINR(grandTotalWithGST)})
                </Button>
              </form>

              {/* Confirmation Banner (Tomorrow on Day 9 we attach the real PDF Download button right here!) */}
              {submittedQuote && (
                <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                        <div className="space-y-1">
                        <p className="font-semibold text-emerald-900">
                            Quotation {submittedQuote.quoteRef} Ready!
                        </p>
                        <p className="text-xs text-emerald-700">
                            Prepared for <strong>{submittedQuote.buyer.companyName}</strong>{" "}
                            ({items.length} line items • {totalWeightKg.toLocaleString("en-IN")} kg)
                        </p>
                        </div>
                    </div>

                    <Button
                        type="button"
                        onClick={handleDownloadPDF}
                        disabled={isGeneratingPdf}
                        className="gap-2 bg-emerald-700 text-white hover:bg-emerald-800"
                    >
                        <Download className="h-4 w-4" />
                        {isGeneratingPdf ? "Building PDF..." : "Download Official PDF"}
                    </Button>
                    </div>
                </div>
                )}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN (5 cols): Bill of Materials Summary */}
        <div className="lg:col-span-5">
          <Card className="sticky top-24 border-slate-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Bill of Materials ({items.length})
              </CardTitle>
              <CardDescription>
                Total Shipment Weight:{" "}
                <strong className="text-slate-900">
                  {totalWeightKg.toLocaleString("en-IN")} kg
                </strong>
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900">
                          {item.productName}
                        </span>
                        <Badge variant="outline" className="text-[10px]">
                          {item.grade}
                        </Badge>
                      </div>
                      <p className="text-slate-500">
                        {item.specificationsSummary}
                      </p>
                      <p className="text-slate-600">
                        {item.quantity} pcs • {item.totalWeightKg} kg
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className="font-bold text-slate-900">
                        {formatINR(item.estimatedTotalINR)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-slate-400 hover:text-red-600"
                        title="Remove"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Ex-Works Subtotal</span>
                  <span>{formatINR(subtotalINR)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST (18%)</span>
                  <span>{formatINR(gstAmountINR)}</span>
                </div>
                <Separator />
                <div className="flex items-baseline justify-between pt-1">
                  <span className="font-bold text-slate-900">
                    Grand Total (Incl. GST)
                  </span>
                  <span className="text-xl font-bold text-orange-600">
                    {formatINR(grandTotalWithGST)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}