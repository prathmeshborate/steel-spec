// src/components/pdf/QuotePDFDocument.tsx
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { QuoteItem } from "@/types/product";
import { RFQFormData } from "@/schemas/rfqSchema";

interface QuotePDFProps {
  quoteRef: string;
  dateStr: string;
  buyer: RFQFormData;
  items: QuoteItem[];
  subtotalINR: number;
  gstAmountINR: number;
  grandTotalWithGST: number;
  totalWeightKg: number;
}

const formatPdfINR = (amount: number) =>
  `Rs. ${amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontSize: 9.5,
    fontFamily: "Helvetica",
    color: "#1e293b",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 2,
    borderBottomColor: "#0f172a",
    paddingBottom: 16,
    marginBottom: 18,
  },
  brandCol: {
    width: "55%",
  },
  brandTitle: {
    fontSize: 20,
    lineHeight: 1.2,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
    marginBottom: 6,
  },
  brandAccent: {
    color: "#ea580c",
  },
  subText: {
    fontSize: 8.5,
    lineHeight: 1.4,
    color: "#64748b",
  },
  quoteBadgeBox: {
    width: "42%",
    alignItems: "flex-end",
  },
  quoteTitle: {
    fontSize: 12.5,
    lineHeight: 1.2,
    fontFamily: "Helvetica-Bold",
    color: "#ea580c",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  refText: {
    fontSize: 10,
    lineHeight: 1.4,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
    marginBottom: 2,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#f8fafc",
    padding: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 18,
  },
  metaCol: {
    width: "48%",
  },
  sectionLabel: {
    fontSize: 8,
    lineHeight: 1.2,
    fontFamily: "Helvetica-Bold",
    color: "#64748b",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  metaText: {
    fontSize: 9,
    lineHeight: 1.45,
    color: "#1e293b",
  },
  boldText: {
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#0f172a",
    color: "#ffffff",
    paddingVertical: 8,
    paddingHorizontal: 10,
    fontFamily: "Helvetica-Bold",
    fontSize: 8.5,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    paddingVertical: 9,
    paddingHorizontal: 10,
    alignItems: "center",
  },
  colIdx: { width: "6%" },
  colDesc: { width: "44%", paddingRight: 8 },
  colQty: { width: "12%", textAlign: "right" },
  colWeight: { width: "16%", textAlign: "right" },
  colTotal: { width: "22%", textAlign: "right" },
  itemTitle: {
    fontSize: 9.5,
    lineHeight: 1.3,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
    marginBottom: 2,
  },
  totalsWrapper: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  totalsBox: {
    width: "48%",
    backgroundColor: "#f8fafc",
    padding: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  totalLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 9,
    lineHeight: 1.4,
    marginBottom: 5,
  },
  grandTotalLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#94a3b8",
    paddingTop: 7,
    marginTop: 4,
    fontSize: 10.5,
    lineHeight: 1.3,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
  },
  termsSection: {
    marginTop: 26,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    fontSize: 8,
    lineHeight: 1.45,
    color: "#64748b",
  },
});

export function QuotePDFDocument({
  quoteRef,
  dateStr,
  buyer,
  items,
  subtotalINR,
  gstAmountINR,
  grandTotalWithGST,
  totalWeightKg,
}: QuotePDFProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.brandCol}>
            <Text style={styles.brandTitle}>
              SteelSpec<Text style={styles.brandAccent}>.io</Text>
            </Text>
            <Text style={styles.subText}>
              Industrial Metals, Seamless Pipes &amp; Forged Flanges
            </Text>
            <Text style={styles.subText}>
              Plot C-42, MIDC Industrial Area, Navi Mumbai - 400705
            </Text>
          </View>

          <View style={styles.quoteBadgeBox}>
            <Text style={styles.quoteTitle}>Commercial Quotation</Text>
            <Text style={styles.refText}>Ref: {quoteRef}</Text>
            <Text style={styles.subText}>Date: {dateStr}</Text>
            <Text style={styles.subText}>Validity: 7 Calendar Days</Text>
          </View>
        </View>

        {/* Buyer & Dispatch Info */}
        <View style={styles.metaRow}>
          <View style={styles.metaCol}>
            <Text style={styles.sectionLabel}>Quotation Prepared For</Text>
            <Text style={[styles.metaText, styles.boldText]}>
              {buyer.companyName}
            </Text>
            <Text style={styles.metaText}>Attn: {buyer.contactPerson}</Text>
            <Text style={styles.metaText}>
              {buyer.workEmail} | +91 {buyer.phone}
            </Text>
            {buyer.gstin ? (
              <Text style={styles.metaText}>GSTIN: {buyer.gstin}</Text>
            ) : null}
          </View>

          <View style={styles.metaCol}>
            <Text style={styles.sectionLabel}>
              Dispatch &amp; Commercial Terms
            </Text>
            <Text style={styles.metaText}>
              Destination: {buyer.deliveryCity}
            </Text>
            <Text style={styles.metaText}>
              Total Est. Weight: {totalWeightKg.toLocaleString("en-IN")} kg
            </Text>
            <Text style={styles.metaText}>
              Certification: EN 10204 3.1 Mill Test Certificate
            </Text>
            {buyer.notes ? (
              <Text style={styles.metaText}>Buyer Note: {buyer.notes}</Text>
            ) : null}
          </View>
        </View>

        {/* Table Header */}
        <View style={styles.tableHeader}>
          <Text style={styles.colIdx}>#</Text>
          <Text style={styles.colDesc}>
            Material &amp; Technical Specification
          </Text>
          <Text style={styles.colQty}>Qty</Text>
          <Text style={styles.colWeight}>Total Wt.</Text>
          <Text style={styles.colTotal}>Est. Amount</Text>
        </View>

        {/* Table Rows */}
        {items.map((item, idx) => (
          <View key={item.id} style={styles.tableRow}>
            <Text style={styles.colIdx}>{idx + 1}</Text>
            <View style={styles.colDesc}>
              <Text style={styles.itemTitle}>
                {item.productName} ({item.grade})
              </Text>
              <Text style={styles.subText}>{item.specificationsSummary}</Text>
              <Text style={styles.subText}>
                Std: {item.standard} | Rate: {formatPdfINR(item.pricePerKg)}/kg
              </Text>
            </View>
            <Text style={styles.colQty}>{item.quantity} pcs</Text>
            <Text style={styles.colWeight}>
              {item.totalWeightKg.toLocaleString("en-IN")} kg
            </Text>
            <Text style={[styles.colTotal, styles.boldText]}>
              {formatPdfINR(item.estimatedTotalINR)}
            </Text>
          </View>
        ))}

        {/* Financial Summary Box */}
        <View style={styles.totalsWrapper}>
          <View style={styles.totalsBox}>
            <View style={styles.totalLine}>
              <Text>Ex-Works Material Subtotal:</Text>
              <Text>{formatPdfINR(subtotalINR)}</Text>
            </View>
            <View style={styles.totalLine}>
              <Text>CGST + SGST / IGST (18%):</Text>
              <Text>{formatPdfINR(gstAmountINR)}</Text>
            </View>
            <View style={styles.grandTotalLine}>
              <Text>Grand Total (Incl. GST):</Text>
              <Text>{formatPdfINR(grandTotalWithGST)}</Text>
            </View>
          </View>
        </View>

        {/* Footer Terms */}
        <View style={styles.termsSection}>
          <Text style={[styles.boldText, { marginBottom: 3 }]}>
            Standard Terms &amp; Conditions:
          </Text>
          <Text>
            1. Weights shown are theoretical engineering estimates; final
            invoicing will be based on actual weighbridge slip at dispatch.
          </Text>
          <Text>
            2. Freight &amp; transit insurance extra at actuals to{" "}
            {buyer.deliveryCity}.
          </Text>
          <Text>
            3. System-generated commercial estimate via SteelSpec.io RFQ
            Configurator.
          </Text>
        </View>
      </Page>
    </Document>
  );
}