import React, { useState, useEffect } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { Button, Input } from "../components/ui";
import { Plus, Search, Filter, Receipt, Download, Printer, MoreVertical, Eye, Trash2, CheckCircle, Clock, XCircle, Edit2, Trash } from "lucide-react";
import { Table, TableRow, TableCell } from "../components/ui/Table";
import { SearchInput } from "../components/ui/SearchInput";
import { Badge } from "../components/ui";
import { formatCurrency, formatDate } from "../lib/utils";
import { createDocument, updateDocument, deleteDocument } from "../lib/firestore";
import { useInvoices, createInvoice, cancelInvoice } from "../lib/billing-hooks";
import { useCustomers } from "../lib/customer-hooks";
import { useItems } from "../lib/inventory-hooks";
import { Invoice } from "../types";
import Modal from "../components/ui/Modal";
import { FormGroup } from "../components/ui/FormGroup";
import { Select } from "../components/ui/Select";
import { generateInvoicePDF } from "../lib/invoice-pdf";
import { printInvoiceA5Landscape } from "../lib/print-utils";
import { useSettings } from "../lib/settings-hooks";

export default function Billing() {
  const { data: invoices = [], loading } = useInvoices();
  const { data: customers = [] } = useCustomers();
  const { data: inventoryItems = [] } = useItems();
  const { settings } = useSettings();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<any | null>(null);
  
  const getNextInvoiceNumber = () => {
    if (!invoices || invoices.length === 0) return `INV-${new Date().getFullYear()}-1001`;
    
    const numbers = invoices
      .map(inv => {
        const parts = inv.invoice_number?.split('-');
        return parts ? parseInt(parts[parts.length - 1]) : 0;
      })
      .filter(num => !isNaN(num));
    
    const maxNum = Math.max(0, ...numbers);
    const nextNum = maxNum < 1000 ? 1001 : maxNum + 1;
    return `INV-${new Date().getFullYear()}-${nextNum}`;
  };

  const [formData, setFormData] = useState<any>({
    invoice_number: "",
    date: new Date().toISOString().split('T')[0],
    customer_id: "",
    customer_name: "",
    items: [{ item_id: "", name: "", quantity: 1, unit_price: 0, gst_rate: 18, amount: 0 }],
    discount: 0,
    gst_enabled: true,
    gst_rate: 18,
    gst_type: "CGST+SGST",
    total_amount: 0,
    amount_paid: 0,
    status: "Unpaid",
    payment_type: "Credit"
  });

  useEffect(() => {
    if (!editingInvoice && isModalOpen && !formData.invoice_number) {
      setFormData(prev => ({ ...prev, invoice_number: getNextInvoiceNumber() }));
    }
  }, [invoices, editingInvoice, isModalOpen]);

  const calculateTotals = (currentItems: any[], discount: number, gstRate: number) => {
    const subtotal = currentItems.reduce((sum: number, item: any) => sum + (item.amount || 0), 0);
    const afterDiscount = subtotal - (discount || 0);
    const gstAmount = (afterDiscount * (gstRate || 0)) / 100;
    const finalTotal = afterDiscount + gstAmount;
    
    return { subtotal, gstAmount, finalTotal };
  };

  const filteredInvoices = invoices.filter(invoice => 
    invoice.invoice_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    invoice.customer_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Paid": return <Badge variant="success" className="gap-1"><CheckCircle size={12} /> Paid</Badge>;
      case "Partial": return <Badge variant="warning" className="gap-1"><Clock size={12} /> Partial</Badge>;
      case "Unpaid": return <Badge variant="danger" className="gap-1"><Clock size={12} /> Unpaid</Badge>;
      case "Cancelled": return <Badge variant="default" className="gap-1"><XCircle size={12} /> Cancelled</Badge>;
      default: return <Badge variant="default">{status}</Badge>;
    }
  };

  const handleOpenModal = (invoice?: any) => {
    if (invoice) {
      setEditingInvoice(invoice);
      setFormData(invoice);
    } else {
      setEditingInvoice(null);
      setFormData({
        invoice_number: getNextInvoiceNumber(),
        date: new Date().toISOString().split('T')[0],
        customer_id: "",
        customer_name: "",
        items: [{ item_id: "", name: "", quantity: 1, unit_price: 0, gst_rate: 18, amount: 0 }],
        discount: 0,
        gst_enabled: true,
        gst_rate: 18,
        gst_type: "CGST+SGST",
        total_amount: 0,
        amount_paid: 0,
        status: "Unpaid",
        payment_type: "Credit"
      });
    }
    setIsModalOpen(true);
  };

  const handleAddItem = () => {
    const newItems = [...formData.items, { item_id: "", name: "", quantity: 1, unit_price: 0, gst_rate: 18, amount: 0 }];
    setFormData({ ...formData, items: newItems });
  };

  const handleRemoveItem = (index: number) => {
    const newItems = formData.items.filter((_: any, i: number) => i !== index);
    const { subtotal: newSubtotal, gstAmount, finalTotal } = calculateTotals(newItems, formData.discount, formData.gst_rate);
    setFormData({ 
      ...formData, 
      items: newItems, 
      subtotal: newSubtotal,
      total_gst: gstAmount,
      total_amount: finalTotal 
    });
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...formData.items];
    const item = { ...newItems[index], [field]: value };
    
    if (field === 'item_id') {
      const selectedItem = inventoryItems.find(i => i.id === value);
      if (selectedItem) {
        item.name = selectedItem.name;
        item.unit_price = selectedItem.selling_price || 0;
      }
    }
    
    item.amount = (item.quantity || 0) * (item.unit_price || 0);
    newItems[index] = item;
    
    const { subtotal: newSubtotal, gstAmount, finalTotal } = calculateTotals(newItems, formData.discount, formData.gst_rate);
    setFormData({ 
      ...formData, 
      items: newItems, 
      subtotal: newSubtotal,
      total_gst: gstAmount,
      total_amount: finalTotal 
    });
  };

  const handleSave = async () => {
    if (!formData.customer_id) {
      alert("Please select a customer first.");
      return;
    }
    
    try {
      if (editingInvoice) {
        await updateDocument('invoices', editingInvoice.id, formData);
      } else {
        await createInvoice(formData);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving invoice:", error);
      alert("Failed to save invoice. Please check stock levels.");
    }
  };

  const handleCancel = async (id: string) => {
    const reason = window.prompt("Reason for cancellation?");
    if (reason) {
      try {
        await cancelInvoice(id, reason);
      } catch (error) {
        console.error("Error cancelling invoice:", error);
      }
    }
  };

  const { subtotal, gstAmount } = calculateTotals(formData.items, formData.discount, formData.gst_rate);

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Billing & Invoicing" 
        description="Create and manage professional GST invoices for your sales."
        action={
          <Button onClick={() => handleOpenModal()}>
            <Plus size={20} className="mr-2" />
            New Invoice
          </Button>
        }
      />

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex gap-2 w-full md:w-auto md:max-w-md">
          <SearchInput 
            placeholder="Search by invoice # or customer..." 
            value={searchQuery}
            onChange={(e: any) => setSearchQuery(e.target.value)}
          />
          <Button variant="outline" size="sm" className="px-3">
            <Filter size={20} />
          </Button>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download size={18} className="mr-2" />
            Export Data
          </Button>
        </div>
      </div>

      <Table headers={["Invoice #", "Date", "Customer", "Total Amount", "Balance Due", "Status", "Actions"]}>
        {loading ? (
          <TableRow>
            <TableCell colSpan={7} className="text-center py-8 text-slate-500">Loading invoices...</TableCell>
          </TableRow>
        ) : filteredInvoices.length === 0 ? (
          <TableRow>
            <TableCell colSpan={7} className="text-center py-8 text-slate-500">No invoices found.</TableCell>
          </TableRow>
        ) : filteredInvoices.map((invoice) => {
          const balanceDue = (Number(invoice.total_amount) || 0) - (Number(invoice.amount_paid) || 0);
          return (
            <TableRow key={invoice.id}>
              <TableCell className="font-mono font-bold text-[#2E4057]">
                {invoice.invoice_number}
              </TableCell>
              <TableCell className="text-slate-500">
                {formatDate(invoice.date)}
              </TableCell>
              <TableCell className="font-medium text-slate-900">
                {invoice.customer_name}
              </TableCell>
              <TableCell className="font-bold text-slate-900">
                {formatCurrency(invoice.total_amount || 0)}
              </TableCell>
              <TableCell className={balanceDue > 0 ? "text-red-500 font-bold" : "text-green-600"}>
                {formatCurrency(balanceDue)}
              </TableCell>
              <TableCell>
                {getStatusBadge(invoice.status)}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700" title="Download PDF" onClick={() => settings && generateInvoicePDF(invoice, settings)}>
                    <Download size={16} />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-amber-600 hover:text-amber-700" title="Print Invoice" onClick={() => settings && printInvoiceA5Landscape(invoice, settings)}>
                    <Printer size={16} />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Edit" onClick={() => handleOpenModal(invoice)}>
                    <Edit2 size={16} />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600" title="Cancel Invoice" onClick={() => handleCancel(invoice.id)}>
                    <XCircle size={16} />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </Table>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingInvoice ? "Edit Invoice" : "Create New Invoice"}
        size="lg"
      >
        <div className="space-y-6">
          {/* Header Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormGroup label="Invoice Number">
              <Input 
                value={formData.invoice_number} 
                onChange={(e) => setFormData({...formData, invoice_number: e.target.value})}
              />
            </FormGroup>
            <FormGroup label="Date">
              <Input 
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </FormGroup>
            <FormGroup label="Customer">
              <Select 
                value={formData.customer_id}
                onChange={(e) => {
                  const customer = customers.find(c => c.id === e.target.value);
                  setFormData({...formData, customer_id: e.target.value, customer_name: customer?.name || ""});
                }}
                options={[
                  { label: "Select Customer", value: "" },
                  ...customers.map(c => ({ label: c.name, value: c.id }))
                ]}
              />
            </FormGroup>
          </div>

          {/* Items Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700">Item</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 w-24">Qty</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 w-32">Price</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-700 w-32">Total</th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700 w-16"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {formData.items.map((item: any, index: number) => (
                  <tr key={index}>
                    <td className="p-2">
                      <Select 
                        value={item.item_id}
                        onChange={(e) => handleItemChange(index, 'item_id', e.target.value)}
                        options={[
                          { label: "Select Item", value: "" },
                          ...inventoryItems.map(i => ({ label: i.name, value: i.id }))
                        ]}
                        className="h-9 text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <Input 
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
                        className="h-9 text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <Input 
                        type="number"
                        value={item.unit_price}
                        onChange={(e) => handleItemChange(index, 'unit_price', Number(e.target.value))}
                        className="h-9 text-xs"
                      />
                    </td>
                    <td className="p-4 text-slate-600 font-medium">
                      {formatCurrency(item.amount || 0)}
                    </td>
                    <td className="p-2 text-center">
                      <button 
                        onClick={() => handleRemoveItem(index)}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="p-3 bg-white border-t border-slate-100">
              <Button variant="ghost" size="sm" onClick={handleAddItem} className="text-[#048A81]">
                <Plus size={16} className="mr-1" /> Add Another Item
              </Button>
            </div>
          </div>

          {/* Totals Section */}
          <div className="flex flex-col md:flex-row justify-between gap-6 pt-4 border-t border-slate-200">
            <div className="space-y-4 flex-1">
              <div className="grid grid-cols-2 gap-4">
                <FormGroup label="GST Rate (%)">
                  <Select 
                    value={formData.gst_rate}
                    onChange={(e) => {
                      const rate = Number(e.target.value);
                      const { subtotal: newSubtotal, gstAmount, finalTotal } = calculateTotals(formData.items, formData.discount, rate);
                      setFormData({
                        ...formData, 
                        gst_rate: rate, 
                        subtotal: newSubtotal,
                        total_gst: gstAmount,
                        total_amount: finalTotal
                      });
                    }}
                    options={[
                      { label: "0% (Exempt)", value: 0 },
                      { label: "5%", value: 5 },
                      { label: "12%", value: 12 },
                      { label: "18%", value: 18 },
                      { label: "28%", value: 28 }
                    ]}
                  />
                </FormGroup>
                <FormGroup label="GST Type">
                  <Select 
                    value={formData.gst_type}
                    onChange={(e) => setFormData({...formData, gst_type: e.target.value})}
                    options={[
                      { label: "Intra-state (CGST/SGST)", value: "CGST+SGST" },
                      { label: "Inter-state (IGST)", value: "IGST" }
                    ]}
                  />
                </FormGroup>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormGroup label="Discount (₹)">
                  <Input 
                    type="number"
                    value={formData.discount}
                    onChange={(e) => {
                      const disc = Number(e.target.value);
                      const { subtotal: newSubtotal, gstAmount, finalTotal } = calculateTotals(formData.items, disc, formData.gst_rate);
                      setFormData({
                        ...formData, 
                        discount: disc, 
                        subtotal: newSubtotal,
                        total_gst: gstAmount,
                        total_amount: finalTotal
                      });
                    }}
                  />
                </FormGroup>
                <FormGroup label="Amount Paid (Advance)">
                  <Input 
                    type="number"
                    value={formData.amount_paid}
                    onChange={(e) => setFormData({...formData, amount_paid: Number(e.target.value)})}
                  />
                </FormGroup>
              </div>
            </div>

            <div className="w-full md:w-72 bg-slate-50 p-6 rounded-xl space-y-3">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-slate-500">
                <span>GST ({formData.gst_rate}%)</span>
                <span>{formatCurrency(gstAmount)}</span>
              </div>
              <div className="flex justify-between text-sm text-slate-500">
                <span>Discount</span>
                <span className="text-red-500">-{formatCurrency(formData.discount)}</span>
              </div>
              <div className="pt-3 border-t border-slate-200 flex justify-between font-bold text-lg text-[#2E4057]">
                <span>Total</span>
                <span>{formatCurrency(formData.total_amount)}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-8">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} size="lg" className="px-8">
              Save Invoice
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
