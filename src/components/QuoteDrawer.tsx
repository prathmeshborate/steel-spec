// src/components/QuoteDrawer.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  PackageOpen,
  Scale,
  Trash2,
} from "lucide-react";
import { useQuoteStore } from "@/store/useQuoteStore";
import { formatINR } from "@/lib/calculations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function QuoteDrawer() {
  const { items, isDrawerOpen, setDrawerOpen, removeItem, clearQuote } =
    useQuoteStore();
  const [mounted, setMounted] = useState(false);

  // Prevent SSR hydration mismatch with localStorage
  useEffect(() => {
    setMounted(true);
  }, []);

  const totalItemsCount = mounted ? items.length : 0;

  const grandTotalWeight = items.reduce(
    (sum, item) => sum + item.totalWeightKg,
    0
  );
  const grandTotalINR = items.reduce(
    (sum, item) => sum + item.estimatedTotalINR,
    0
  );

  return (
    <Sheet open={isDrawerOpen} onOpenChange={setDrawerOpen}>
      {/* Trigger Button inside Navbar */}
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="gap-2 border-slate-300"
          />
        }
      >
        <FileText className="h-4 w-4 text-orange-600" />
        <span>Quote List</span>
        <span className="rounded-full bg-slate-900 px-2 py-0.5 text-xs font-semibold text-white">
          {totalItemsCount}
        </span>
      </SheetTrigger>

      {/* Slide-out Panel */}
      <SheetContent className="flex w-full flex-col sm:max-w-lg">
        <SheetHeader className="border-b pb-4">
          <div className="flex items-center justify-between pr-6">
            <SheetTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-orange-600" />
              Active RFQ Specification List
            </SheetTitle>
            {items.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearQuote}
                className="h-8 text-xs text-slate-500 hover:text-red-600"
              >
                Clear All
              </Button>
            )}
          </div>
          <SheetDescription>
            Review your configured items before generating an official PDF
            quotation.
          </SheetDescription>
        </SheetHeader>

        {/* Scrollable List of Configured Items */}
        <div className="flex-1 overflow-y-auto py-4">
          {!mounted || items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center space-y-3 text-center">
              <div className="rounded-full bg-slate-100 p-4 text-slate-400">
                <PackageOpen className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <p className="font-medium text-slate-800">
                  Your quote list is empty
                </p>
                <p className="max-w-xs text-xs text-slate-500">
                  Configure pipes, flanges, or steel plates and click &ldquo;Add
                  to Quote Request&rdquo; to build a bulk estimate.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">
                          {item.productName}
                        </span>
                        <Badge
                          variant="secondary"
                          className="text-[11px] font-semibold"
                        >
                          {item.grade}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {item.specificationsSummary}
                      </p>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(item.id)}
                      className="h-7 w-7 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      title="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <Separator className="my-2.5" />

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      Qty:{" "}
                      <strong className="text-slate-800">
                        {item.quantity} pcs
                      </strong>{" "}
                      ({item.totalWeightKg.toLocaleString("en-IN")} kg)
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {formatINR(item.estimatedTotalINR)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Footer with Grand Totals & Checkout CTA */}
        {mounted && items.length > 0 && (
          <SheetFooter className="border-t bg-slate-50 pt-4 sm:flex-col sm:space-x-0">
            <div className="w-full space-y-2 pb-3">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Scale className="h-3.5 w-3.5 text-slate-400" />
                  Combined Shipment Weight:
                </span>
                <span className="font-semibold text-slate-900">
                  {grandTotalWeight.toLocaleString("en-IN")} kg
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-slate-800">
                  Estimated Grand Total:
                </span>
                <span className="text-xl font-bold text-slate-900">
                  {formatINR(grandTotalINR)}
                </span>
              </div>
            </div>

            <Link
              href="/rfq"
              onClick={() => setDrawerOpen(false)}
              className="w-full"
            >
              <Button className="w-full gap-2 bg-orange-600 font-semibold text-white hover:bg-orange-700">
                Proceed to Official PDF Quote
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}