import React, { useState } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { Button, Input, Badge } from "../components/ui";
import { Plus, Filter, History, Wallet, Landmark, Smartphone, FileText, Trash2, Edit2, CheckCircle2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Table, TableRow, TableCell } from "../components/ui/Table";
import { SearchInput } from "../components/ui/SearchInput";
import { formatCurrency, formatDate } from "../lib/utils";
import { createDocument, updateDocument, deleteDocument, getDocumentsByFilter } from "../lib/firestore";
import { usePayments } from "../lib/payment-hooks";
import { useCustomers } from "../lib/customer-hooks";
import { useInvoices } from "../lib/billing-hooks";
import { useSuppliers, useSupplierPayments, recordSupplierPayment, deleteSupplierPayment } from "../lib/supplier-hooks";
import Modal from "../components/ui/Modal";
import { FormGroup } from "../components/ui/FormGroup";
import { Select } from "../components/ui/Select";
import { Payment, SupplierPayment } from "../types";

export default function Payments() {
  const [activeTab, setActiveTab] = useState<"customer" | "supplier">("customer");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Customer Data
  const { data: payments = [], loading: loadingPayments } = usePayments();
  const { data: customers = [] } = useCustomers();
  
  // Supplier Data
  const { data: supplierPayments = [], loading: loadingSuppliers } = useSupplierPayments();
  const { data: suppliers = [] } = useSuppliers();

  const loading = activeTab === "customer" ? loadingPayments : loadingSuppliers;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<any | null>(null);
  
  // Form State for Recording Payments
  const [formData, setFormData] = useState<any>({
    // Shared
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    mode: "Cash",
    reference_no: "",
    notes: "",
    // Customer specific
    customer_id: "",
    customer_name: "",
    invoice_ids: [],
    // Supplier specific
    supplier_id: "",
    supplier_name: ""
  });

  // Fetch invoices for the currently selected customer
  const { data: customerInvoices = [] } = useInvoices(formData.customer_id);

  const filteredPayments = activeTab === "customer" 
    ? payments.filter(p => 
        p.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p as any).reference_no?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : supplierPayments.filter(p => 
        suppliers.find(s => s.id === p.supplier_id)?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.reference_no?.toLowerCase().includes(searchQuery.toLowerCase())
      );

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case "Cash": return <Wallet size={14} className="text-green-600" />;
      case "Bank Transfer": return <Landmark size={14} className="text-blue-600" />;
      case "UPI": return <Smartphone size={14} className="text-purple-600" />;
      case "Cheque": return <FileText size={14} className="text-orange-600" />;
      default: return null;
    }
  };

  const handleOpenModal = (payment?: any) => {
    if (payment) {
      setEditingPayment(payment);
      setFormData({
        ...payment,
        mode: payment.mode || "Cash",
        reference_no: payment.reference_no || "",
        amount: payment.amount || 0,
        date: payment.date || new Date().toISOString().split('T')[0],
      });
    } else {
      setEditingPayment(null);
      setFormData({
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        mode: "Cash",
        reference_no: "",
        notes: "",
        customer_id: "",
        customer_name: "",
        invoice_ids: [],
        supplier_id: "",
        supplier_name: ""
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (activeTab === "customer") {
      await handleCustomerSave();
    } else {
      await handleSupplierSave();
    }
  };

  const handleCustomerSave = async () => {
    if (!formData.customer_id) {
      alert("Please select a customer first.");
      return;
    }
    if (formData.amount <= 0) {
      alert("Please enter a valid payment amount.");
      return;
    }
    
    try {
      if (editingPayment) {
        await updateDocument('payments', editingPayment.id, {
          ...formData,
          amount: Number(formData.amount)
        });
      } else {
        await createDocument('payments', {
          ...formData,
          amount: Number(formData.amount)
        });
        
        // Sync with invoices
        if (formData.invoice_ids && formData.invoice_ids.length > 0) {
          let remainingPayment = Number(formData.amount);
          for (const invoiceNum of formData.invoice_ids) {
            if (remainingPayment <= 0) break;
            const invoices = await getDocumentsByFilter('invoices', 'invoice_number', invoiceNum);
            if (invoices && invoices.length > 0) {
              const invoice = invoices[0];
              const balanceDue = Number(invoice.total_amount) - Number(invoice.amount_paid || 0);
              if (balanceDue > 0) {
                const applyAmount = Math.min(remainingPayment, balanceDue);
                const newPaid = Number(invoice.amount_paid || 0) + applyAmount;
                remainingPayment -= applyAmount;
                await updateDocument('invoices', invoice.id, {
                  amount_paid: newPaid,
                  status: newPaid >= Number(invoice.total_amount) ? 'Paid' : 'Partial'
                });
              }
            }
          }
        }
      }
      setIsModalOpen(false);
      alert("Payment recorded successfully!");
    } catch (error: any) {
      console.error("Error saving customer payment:", error);
      alert(`Error: ${error.message}`);
    }
  };

  const handleSupplierSave = async () => {
    if (!formData.supplier_id) {
      alert("Please select a supplier first.");
      return;
    }
    if (formData.amount <= 0) {
      alert("Please enter a valid payment amount.");
      return;
    }

    try {
      if (editingPayment) {
        // Safe Update: Revert the old balance first, then record the new one
        await deleteSupplierPayment(editingPayment.id);
        await recordSupplierPayment(
          formData.supplier_id,
          Number(formData.amount),
          formData.date,
          formData.mode,
          formData.reference_no,
          formData.notes
        );
      } else {
        await recordSupplierPayment(
          formData.supplier_id,
          Number(formData.amount),
          formData.date,
          formData.mode,
          formData.reference_no,
          formData.notes
        );
      }
      setIsModalOpen(false);
      alert("Supplier payment recorded and balance updated!");
    } catch (error: any) {
      console.error("Error saving supplier payment:", error);
      alert(`Error: ${error.message}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this payment record? This will revert the supplier's balance.")) {
      try {
        if (activeTab === "supplier") {
          await deleteSupplierPayment(id);
        } else {
          // Note: Customer Receipts don't have a recordReceipt/deleteReceipt hook yet, 
          // let's stick to standard delete for now but ideally they should also revert balance.
          await deleteDocument('payments', id);
        }
      } catch (error) {
        console.error("Error deleting payment:", error);
      }
    }
  };

  const toggleInvoice = (invoiceNumber: string) => {
    const currentInvoices = [...(formData.invoice_ids || [])];
    const index = currentInvoices.indexOf(invoiceNumber);
    if (index > -1) {
      currentInvoices.splice(index, 1);
    } else {
      currentInvoices.push(invoiceNumber);
    }
    setFormData({ ...formData, invoice_ids: currentInvoices });
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Payments & Cash Flow" 
        description="Manage cash inflows from customers and outflows to suppliers."
        action={
          <Button onClick={() => handleOpenModal()}>
            <Plus size={20} className="mr-2" />
            {activeTab === "customer" ? "Record Receipt" : "Record Supplier Payment"}
          </Button>
        }
      />

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button 
            onClick={() => setActiveTab("customer")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "customer" ? "bg-white text-green-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            Customer Receipts (In)
          </button>
          <button 
            onClick={() => setActiveTab("supplier")}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "supplier" ? "bg-white text-red-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            Supplier Payments (Out)
          </button>
        </div>

        <div className="flex gap-2 w-full md:w-auto md:max-w-md">
          <SearchInput 
            placeholder={`Search ${activeTab === "customer" ? "customers" : "suppliers"}...`} 
            value={searchQuery}
            onChange={(e: any) => setSearchQuery(e.target.value)}
          />
          <Button variant="outline" size="sm" className="px-3">
            <Filter size={20} />
          </Button>
        </div>
      </div>

      <Table headers={[
        activeTab === "customer" ? "Customer" : "Supplier",
        activeTab === "customer" ? "Amount Received" : "Amount Paid",
        "Date", "Mode", "Reference", 
        activeTab === "customer" ? "Invoices" : "Notes", 
        "Actions"
      ]}>
        {loading ? (
          <TableRow>
            <TableCell colSpan={7} className="text-center py-8 text-slate-500">Loading data...</TableCell>
          </TableRow>
        ) : filteredPayments.length === 0 ? (
          <TableRow>
            <TableCell colSpan={7} className="text-center py-8 text-slate-500">No records found.</TableCell>
          </TableRow>
        ) : filteredPayments.map((p: any) => (
          <TableRow key={p.id}>
            <TableCell className="font-medium text-slate-900">
              {activeTab === "customer" ? p.customer_name : suppliers.find(s => s.id === p.supplier_id)?.name || "Unknown"}
            </TableCell>
            <TableCell className={`font-bold ${activeTab === "customer" ? "text-green-600" : "text-red-600"}`}>
              {activeTab === "customer" ? "+" : "-"}{formatCurrency(p.amount || 0)}
            </TableCell>
            <TableCell className="text-slate-500">
              {formatDate(p.date)}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                {getModeIcon(p.mode || "Cash")}
                <span className="text-sm font-medium">{p.mode || "Cash"}</span>
              </div>
            </TableCell>
            <TableCell className="text-slate-500 font-mono text-xs uppercase">
              {p.reference_no || "N/A"}
            </TableCell>
            <TableCell>
              {activeTab === "customer" ? (
                <div className="flex flex-wrap gap-1">
                  {p.invoice_ids?.map((id: string) => (
                    <Badge key={id} variant="default" className="text-[10px] py-0 px-1.5">{id}</Badge>
                  ))}
                </div>
              ) : (
                <span className="text-slate-500 text-sm truncate max-w-[150px] block">{p.notes || "-"}</span>
              )}
            </TableCell>
            <TableCell>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Edit" onClick={() => handleOpenModal(p)}>
                  <Edit2 size={16} />
                </Button>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600" title="Delete" onClick={() => handleDelete(p.id)}>
                  <Trash2 size={16} />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </Table>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={activeTab === "customer" 
          ? (editingPayment ? "Edit Receipt" : "Record Receipt")
          : (editingPayment ? "Edit Supplier Payment" : "Record Supplier Payment")
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Record</Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormGroup label={activeTab === "customer" ? "Customer Name" : "Supplier Name"}>
            <Select 
              value={activeTab === "customer" ? formData.customer_id : formData.supplier_id}
              onChange={(e) => {
                if (activeTab === "customer") {
                  const customer = customers.find(c => c.id === e.target.value);
                  setFormData({...formData, customer_id: e.target.value, customer_name: customer?.name || ""});
                } else {
                  const supplier = suppliers.find(s => s.id === e.target.value);
                  setFormData({...formData, supplier_id: e.target.value, supplier_name: supplier?.name || ""});
                }
              }}
              options={[
                { label: `Select ${activeTab === "customer" ? "Customer" : "Supplier"}`, value: "" },
                ...(activeTab === "customer" ? customers : suppliers).map((x: any) => ({ label: x.name, value: x.id }))
              ]}
            />
          </FormGroup>

          <div className="grid grid-cols-2 gap-4">
            <FormGroup label={activeTab === "customer" ? "Amount Received (₹)" : "Amount Paid (₹)"}>
              <Input 
                type="number"
                value={formData.amount || ""}
                onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value) || 0})}
              />
            </FormGroup>
            <FormGroup label="Date">
              <Input 
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </FormGroup>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <FormGroup label="Payment Mode">
              <Select 
                value={formData.mode}
                onChange={(e) => setFormData({...formData, mode: e.target.value as any})}
                options={[
                  { label: "Cash", value: "Cash" },
                  { label: "Bank Transfer", value: "Bank Transfer" },
                  { label: "UPI", value: "UPI" },
                  { label: "Cheque", value: "Cheque" }
                ]}
              />
            </FormGroup>
            <FormGroup label="Reference No.">
              <Input 
                value={formData.reference_no}
                onChange={(e) => setFormData({...formData, reference_no: e.target.value})}
                placeholder="e.g. TXN-123456"
              />
            </FormGroup>
          </div>

          {activeTab === "customer" ? (
            <FormGroup label="Select Invoices">
              {!formData.customer_id ? (
                <p className="text-xs text-slate-500 italic">Please select a customer to see available invoices.</p>
              ) : customerInvoices.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No invoices found for this customer.</p>
              ) : (
                <div className="border border-slate-200 rounded-lg max-h-40 overflow-y-auto p-2 space-y-2">
                  {customerInvoices.map((invoice) => {
                    const isSelected = formData.invoice_ids?.includes(invoice.invoice_number);
                    const remaining = invoice.total_amount - (invoice.amount_paid || 0);
                    
                    return (
                      <div 
                        key={invoice.id} 
                        className={`flex items-center justify-between p-2 rounded-md border cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-transparent hover:bg-slate-100'
                        }`}
                        onClick={() => toggleInvoice(invoice.invoice_number)}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-4 h-4 rounded border flex items-center justify-center ${isSelected ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-300'}`}>
                            {isSelected && <CheckCircle2 size={12} className="text-white" />}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900">{invoice.invoice_number}</p>
                            <p className="text-[10px] text-slate-500">{formatDate(invoice.date)}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-slate-700">{formatCurrency(invoice.total_amount)}</p>
                          <p className="text-[10px] text-blue-600 font-medium">Due: {formatCurrency(remaining)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </FormGroup>
          ) : (
            <FormGroup label="Notes / Description">
              <Input 
                value={formData.notes || ""}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="Optional payment details"
              />
            </FormGroup>
          )}
        </div>
      </Modal>
    </div>
  );
}
