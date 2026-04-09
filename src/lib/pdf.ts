import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Invoice, Settings } from "../types";
import { formatCurrency, formatDate } from "./utils";

export function generateInvoicePDF(invoice: Invoice, settings: Settings) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  // Header
  doc.setFontSize(20);
  doc.setTextColor(46, 64, 87); // #2E4057
  doc.text(settings.firm_name, 14, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139); // #64748b
  doc.text(settings.firm_address, 14, 28);
  doc.text(`GSTIN: ${settings.firm_gstin}`, 14, 33);

  // Invoice Info
  doc.setFontSize(12);
  doc.setTextColor(46, 64, 87);
  doc.text("INVOICE", pageWidth - 50, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Invoice #: ${invoice.invoice_number}`, pageWidth - 50, 28);
  doc.text(`Date: ${formatDate(invoice.date)}`, pageWidth - 50, 33);

  // Bill To
  doc.setFontSize(11);
  doc.setTextColor(46, 64, 87);
  doc.text("BILL TO:", 14, 50);
  doc.setFontSize(10);
  doc.text(invoice.customer_name || "", 14, 56);
  // Add customer details if available

  // Table
  const tableData = invoice.items.map((item, index) => [
    index + 1,
    item.name,
    item.quantity,
    formatCurrency(item.unit_price),
    `${item.gst_rate}%`,
    formatCurrency(item.amount)
  ]);

  autoTable(doc, {
    startY: 65,
    head: [["#", "Item Description", "Qty", "Price", "GST", "Amount"]],
    body: tableData,
    theme: "striped",
    headStyles: { fillColor: [46, 64, 87] },
    styles: { fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 10 },
      2: { cellWidth: 20 },
      3: { cellWidth: 30 },
      4: { cellWidth: 15 },
      5: { cellWidth: 30, halign: "right" }
    }
  });

  const finalY = (doc as any).lastAutoTable.finalY + 10;

  // Totals
  doc.text(`Subtotal: ${formatCurrency(invoice.subtotal)}`, pageWidth - 70, finalY);
  doc.text(`GST: ${formatCurrency(invoice.total_gst)}`, pageWidth - 70, finalY + 7);
  
  doc.setFontSize(12);
  doc.setTextColor(46, 64, 87);
  doc.text(`Total Amount: ${formatCurrency(invoice.total_amount)}`, pageWidth - 70, finalY + 16);

  // Footer
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text("Thank you for your business!", 14, finalY + 30);
  if (invoice.notes) {
    doc.text(`Notes: ${invoice.notes}`, 14, finalY + 35);
  }

  doc.save(`${invoice.invoice_number}.pdf`);
}
