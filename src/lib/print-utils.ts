import { Invoice, Settings } from "../types";
import { formatDate } from "./utils";

const formatCurrency = (amount: number) => {
  return "Rs. " + amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

function getPrintIframe() {
  const id = 'print-iframe';
  let iframe = document.getElementById(id) as HTMLIFrameElement;
  if (!iframe) {
    iframe = document.createElement('iframe');
    iframe.id = id;
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = 'none';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);
  }
  return iframe;
}

export function printInvoiceA5Landscape(invoice: Invoice, settings: Settings) {
  const iframe = getPrintIframe();
  const printWindow = iframe.contentWindow;
  if (!printWindow) return;

  const totalQty = invoice.items.reduce((sum, item) => sum + item.quantity, 0);

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Invoice - ${invoice.invoice_number}</title>
      <style>
        @page {
          size: A5 landscape;
          margin: 5mm;
        }
        body {
          font-family: 'Helvetica', 'Arial', sans-serif;
          margin: 0;
          padding: 0;
          color: #000;
          font-size: 8.5pt;
          line-height: 1.2;
        }
        .container {
          width: 100%;
          border: 0.2mm solid #000;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
        }
        .header-top {
          display: flex;
          border-bottom: 0.2mm solid #000;
          padding: 2mm;
          min-height: 20mm;
        }
        .logo-section {
          width: 18mm;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .logo-placeholder {
          width: 12mm;
          height: 12mm;
          border: 0.2mm solid #000;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 5pt;
          text-align: center;
          overflow: hidden;
        }
        .business-info {
          flex: 1;
          padding-left: 4mm;
        }
        .firm-name {
          font-size: 14pt;
          font-weight: bold;
          margin-bottom: 0.5mm;
        }
        .firm-details {
          font-size: 7.5pt;
        }
        .header-meta {
          width: 65mm;
          font-size: 7.5pt;
          border-left: 0.1mm solid #000;
          padding-left: 2mm;
        }
        .meta-row {
          display: flex;
          border-bottom: 0.2mm solid #000;
          min-height: 22mm;
        }
        .customer-section {
          width: 75mm;
          border-right: 0.2mm solid #000;
          padding: 1.5mm;
        }
        .invoice-type-section {
          flex: 1;
          border-right: 0.2mm solid #000;
          padding: 1.5mm;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        .invoice-meta-section {
          width: 60mm;
          padding: 1.5mm;
        }
        .label-value {
          display: flex;
          margin-bottom: 0.5mm;
        }
        .label {
          font-weight: bold;
          width: 20mm;
        }
        .value {
          flex: 1;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          flex-grow: 1;
        }
        th {
          background-color: #bef0f0;
          border: 0.1mm solid #000;
          padding: 1.2mm;
          text-align: center;
          font-weight: bold;
          font-size: 8pt;
        }
        td {
          border: 0.1mm solid #000;
          padding: 1.2mm;
          font-size: 8pt;
        }
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        
        .summary-banner {
          display: flex;
          justify-content: space-between;
          padding: 1mm 2mm;
          border-bottom: 0.2mm solid #000;
          font-weight: bold;
          font-size: 8pt;
        }
        
        .bottom-section {
          display: flex;
          min-height: 30mm;
        }
        .bank-details {
          flex: 1;
          padding: 2mm;
          font-size: 7.5pt;
          border-right: 0.2mm solid #000;
        }
        .footer-summary {
          width: 65mm;
          padding: 1.5mm;
        }
        .summary-item {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5mm;
          font-weight: bold;
          font-size: 8pt;
        }
        .grand-total {
          border-top: 0.3mm solid #000;
          margin-top: 1mm;
          padding-top: 1mm;
          font-size: 10.5pt;
        }
        
        .footer-signature {
          display: flex;
          justify-content: space-between;
          padding: 8mm 2mm 2mm 2mm;
          font-size: 7.5pt;
        }
        .sig-box {
          text-align: center;
          width: 40mm;
        }
        .for-firm {
          text-align: right;
          width: 60mm;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header-top">
          <div class="logo-section">
            <div class="logo-placeholder">
              ${settings.firm_logo_url ? `<img src="${settings.firm_logo_url}" style="width:100%; height:100%; object-fit:contain">` : 'LOGO'}
            </div>
          </div>
          <div class="business-info">
            <div class="firm-name">${settings.firm_name || 'BOOSTIFY CORP'}</div>
            <div class="firm-details">
              ${settings.firm_address || ''}<br>
              Phone: ${settings.firm_phone || ''} | Email: ${settings.firm_email || ''}
            </div>
          </div>
          <div class="header-meta">
            <div><strong>GSTIN:</strong> ${settings.firm_gstin || ''}</div>
            <div><strong>License:</strong> ${settings.firm_license || ''}</div>
            <div><strong>PAN:</strong> ${settings.firm_license || ''}</div>
          </div>
        </div>

        <div class="meta-row">
          <div class="customer-section">
            <div class="label-value">
              <div class="label">Customer</div>
              <div class="value">: <strong>${invoice.customer_name || 'Walking Customer'}</strong></div>
            </div>
            <div class="label-value">
              <div class="label">Date</div>
              <div class="value">: ${formatDate(invoice.date)}</div>
            </div>
            <div class="label-value">
              <div class="label">Mobile</div>
              <div class="value">: ${invoice.notes || 'N/A'}</div>
            </div>
          </div>
          <div class="invoice-type-section">
            <div style="font-size: 11pt; font-weight: bold;">TAX INVOICE</div>
            <div style="font-size: 9pt;">[ ${invoice.payment_type.toUpperCase()} ]</div>
          </div>
          <div class="invoice-meta-section">
            <div class="label-value">
              <div class="label">Invoice No.</div>
              <div class="value">: <strong>${invoice.invoice_number}</strong></div>
            </div>
            <div class="label-value">
              <div class="label">Due Date</div>
              <div class="value">: ${formatDate(invoice.date)}</div>
            </div>
            <div class="label-value">
              <div class="label">Order ID</div>
              <div class="value">: ${invoice.id.slice(0, 8).toUpperCase()}</div>
            </div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 10mm">Sn.</th>
              <th>Description</th>
              <th style="width: 15mm">Qty</th>
              <th style="width: 25mm">Rate</th>
              <th style="width: 15mm">GST%</th>
              <th style="width: 30mm">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${invoice.items.map((item, index) => `
              <tr>
                <td class="text-center">${index + 1}</td>
                <td>${item.name}</td>
                <td class="text-center">${item.quantity}</td>
                <td class="text-right">${formatCurrency(item.unit_price)}</td>
                <td class="text-center">${item.gst_rate}%</td>
                <td class="text-right">${formatCurrency(item.amount)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="summary-banner">
          <div>Total Inclusive GST Value: ${formatCurrency(invoice.total_amount)}</div>
          <div>Total Items: ${invoice.items.length} | Total Qty: ${totalQty}</div>
        </div>

        <div class="bottom-section">
          <div class="bank-details">
            <strong>Payment Info & Bank Details:</strong><br>
            Bank Name: ${settings.bank_name || ''}<br>
            A/C No: ${settings.account_no || ''}<br>
            IFSC: ${settings.ifsc_code || ''}<br>
            UPI ID: ${settings.upi_id || ''}<br>
            <div style="margin-top: 2mm; font-size: 7pt; color: #444;">Terms: Goods once sold will not be exchanged.</div>
          </div>
          <div class="footer-summary">
            <div class="summary-item">
              <span>Sub Total</span>
              <span>${formatCurrency(invoice.subtotal)}</span>
            </div>
            <div class="summary-item">
              <span>Discount (-)</span>
              <span>${formatCurrency(invoice.discount || 0)}</span>
            </div>
            <div class="summary-item">
              <span>GST Amount (+)</span>
              <span>${formatCurrency(invoice.total_gst)}</span>
            </div>
            <div class="summary-item grand-total">
              <span>Grand Total</span>
              <span>${formatCurrency(invoice.total_amount)}</span>
            </div>
          </div>
        </div>

        <div class="footer-signature">
          <div class="sig-box" style="border-top: 0.1mm solid #000; font-weight: bold; padding-top: 1mm">Receiver Signature</div>
          <div class="for-firm">
            For ${settings.firm_name || 'BOOSTIFY CORP'}
            <div style="height: 10mm"></div>
            <div style="font-size: 7pt; font-weight: normal;">Authorized Signatory</div>
          </div>
        </div>
      </div>
      <script>
        window.onload = () => {
          setTimeout(() => { 
            window.print(); 
          }, 500);
        };
      </script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

export function printWindow() {
  window.print();
}
