import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDate } from "./utils";
import { Invoice, Settings } from "../types";

// Local formatter to avoid ₹ encoding issues in jsPDF default fonts
const formatModelCurrency = (amount: number) => {
  return "Rs. " + amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

export function generateInvoicePDF(invoice: Invoice, settings: Settings) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a5"
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 5;
  const topHeaderHeight = 22;

  // --- TOP PAGE HEADER ---
  doc.setLineWidth(0.2);
  doc.setDrawColor(0, 0, 0);
  doc.rect(margin, margin, pageWidth - (margin * 2), topHeaderHeight);

  // Logo Placeholder
  doc.circle(margin + 10, margin + 11, 7, "S");
  doc.setFontSize(6);
  doc.text("YOUR", margin + 7.5, margin + 9);
  doc.text("LOGO", margin + 7.5, margin + 12);
  doc.text("HERE", margin + 7.8, margin + 15);

  // Business Info
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(settings.firm_name || "BOOSTIFY CORP", margin + 22, margin + 8);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.text(settings.firm_address || "", margin + 22, margin + 12);
  doc.text(`${settings.firm_phone || ""} | ${settings.firm_email || ""}`, margin + 22, margin + 16);

  // Header Details
  doc.setFont("helvetica", "bold");
  doc.text(`GSTIN : ${settings.firm_gstin || ""}`, pageWidth - margin - 55, margin + 8);
  doc.setFont("helvetica", "normal");
  doc.text(`Phone : ${settings.firm_phone || ""}`, pageWidth - margin - 55, margin + 12);
  doc.text(`E-Mail : ${settings.firm_email || ""}`, pageWidth - margin - 55, margin + 16);
  doc.text(`License No. : ${settings.firm_license || ""}`, pageWidth - margin - 55, margin + 20);

  // --- CUSTOMER & INVOICE META ROW ---
  const metaY = margin + topHeaderHeight;
  const col1Width = 75;
  const col2Width = 53;
  const col3Width = pageWidth - (margin * 2) - col1Width - col2Width;
  const metaHeight = 25;

  doc.rect(margin, metaY, col1Width, metaHeight);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("Shop Name", margin + 2, metaY + 5);
  doc.text(": " + (invoice.customer_name || "RAJ TEXTILE"), margin + 22, metaY + 5);
  
  doc.setFontSize(7);
  doc.text("Shop Address", margin + 2, metaY + 9);
  doc.setFont("helvetica", "normal");
  doc.text(": SHOP NO. 2, MAIN STREET", margin + 22, metaY + 9);
  doc.text(": RAJKOT - 360001", margin + 22, metaY + 13);
  
  doc.setFont("helvetica", "bold");
  doc.text("Mobile No.", margin + 2, metaY + 17);
  doc.setFont("helvetica", "normal");
  doc.text(": 98989 89898", margin + 22, metaY + 17);
  
  doc.setFont("helvetica", "bold");
  doc.text("Old Balance", margin + 2, metaY + 21);
  doc.setFont("helvetica", "normal");
  doc.text(": " + formatModelCurrency(5078.00), margin + 22, metaY + 21);

  doc.rect(margin + col1Width, metaY, col2Width, metaHeight);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("SALE INVOICE", margin + col1Width + 14, metaY + 10);
  doc.setFontSize(9);
  doc.text("[ " + invoice.payment_type.toUpperCase() + " ]", margin + col1Width + 18, metaY + 16);

  doc.rect(margin + col1Width + col2Width, metaY, col3Width, metaHeight);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  const metaLabelsX = margin + col1Width + col2Width + 2;
  const metaValueX = margin + col1Width + col2Width + 20;
  
  doc.text("Invoice No.", metaLabelsX, metaY + 5);
  doc.text(": " + invoice.invoice_number, metaValueX, metaY + 5);
  
  doc.text("Invoice Date", metaLabelsX, metaY + 10);
  doc.text(": " + formatDate(invoice.date), metaValueX, metaY + 10);
  
  doc.text("Due Date", metaLabelsX, metaY + 15);
  doc.text(": " + formatDate(invoice.date), metaValueX, metaY + 15);
  
  doc.text("Order No.", metaLabelsX, metaY + 20);
  doc.text(": " + (invoice.id.slice(0, 8).toUpperCase()), metaValueX, metaY + 20);

  // --- ITEMS TABLE ---
  const tableHeaders = [["Sn.", "Product Description", "Qty", "Rate", "GST (%)", "Amount"]];
  const tableRows = invoice.items.map((item, index) => [
    index + 1,
    item.name,
    item.quantity,
    formatModelCurrency(item.unit_price),
    `${item.gst_rate}%`,
    formatModelCurrency(item.amount)
  ]);

  autoTable(doc, {
    head: tableHeaders,
    body: tableRows,
    startY: metaY + metaHeight,
    margin: { left: margin, right: margin },
    styles: { 
      fontSize: 8, 
      cellPadding: 2, 
      lineColor: [0, 0, 0], 
      lineWidth: 0.1,
      textColor: [0, 0, 0]
    },
    headStyles: { 
      fillColor: [190, 240, 240], 
      fontStyle: "bold"
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: "auto" },
      2: { cellWidth: 15, halign: "center" },
      3: { cellWidth: 25, halign: "right" },
      4: { cellWidth: 20, halign: "center" },
      5: { cellWidth: 30, halign: "right" }
    }
  });

  const finalY = (doc as any).lastAutoTable.finalY;

  // --- SUMMARY ROW ---
  doc.rect(margin, finalY, pageWidth - (margin * 2), 6);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text(`Total Inclusive GST Value : ${formatModelCurrency(invoice.total_amount)}`, margin + 2, finalY + 4);
  doc.text(`Total Qty : ${invoice.items.reduce((sum, item) => sum + item.quantity, 0)}`, pageWidth - margin - 35, finalY + 4);

  // --- BOTTOM DETAILS ---
  const bottomY = finalY + 6;
  const bottomHeight = 30;
  const summaryWidth = 65;

  // totals on the right
  const summaryBoxX = pageWidth - margin - summaryWidth;
  doc.rect(summaryBoxX, bottomY, summaryWidth, bottomHeight);
  
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  const rowStartX = summaryBoxX + 2;
  const rowValueX = summaryBoxX + 38;

  doc.text("Sub Total", rowStartX, bottomY + 6);
  doc.text(": " + formatModelCurrency(invoice.subtotal), rowValueX, bottomY + 6);
  
  doc.text("Discount (-)", rowStartX, bottomY + 11);
  doc.text(": " + formatModelCurrency(invoice.discount || 0), rowValueX, bottomY + 11);

  doc.text("GST Amount (+)", rowStartX, bottomY + 16);
  doc.text(": " + formatModelCurrency(invoice.total_gst), rowValueX, bottomY + 16);

  doc.line(summaryBoxX, bottomY + 19, summaryBoxX + summaryWidth, bottomY + 19);
  
  doc.setFontSize(10);
  doc.text("Grand Total", rowStartX, bottomY + 26);
  doc.text(": " + formatModelCurrency(invoice.total_amount), rowValueX, bottomY + 26);

  // Footer
  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.text("Bank: " + (settings.bank_name || "") + " | A/C: " + (settings.account_no || "") + " | IFSC: " + (settings.ifsc_code || ""), margin + 2, pageHeight - 12);
  doc.text("Terms & Conditions: Goods once sold will not be exchanged.", margin + 2, pageHeight - 8);
  doc.text("Receiver Signature", margin + 80, pageHeight - 8);
  doc.text(`For ${settings.firm_name || "BOOSTIFY CORP"}`, pageWidth - margin - 50, pageHeight - 8);

  doc.save(`${invoice.invoice_number}.pdf`);
}
