import React, { useState, useEffect } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { Button, Input } from "../components/ui";
import { Plus, Search, Filter, Receipt, Download, Printer, MoreVertical, Eye, Trash2, CheckCircle, Clock, XCircle, Edit2 } from "lucide-react";
import { Table, TableRow, TableCell } from "../components/ui/Table";
import { SearchInput } from "../components/ui/SearchInput";
import { Badge } from "../components/ui";
import { formatCurrency, formatDate } from "../lib/utils";
import { db, collection, onSnapshot, handleFirestoreError, OperationType } from "../firebase";
import { createDocument, updateDocument, deleteDocument } from "../lib/firestore";
import Modal from "../components/ui/Modal";
import { FormGroup } from "../components/ui/FormGroup";
import { Select } from "../components/ui/Select";

interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  customerName: string;
  totalAmount: number;
  amountPaid: number;
  status: "Paid" | "Unpaid" | "Partial" | "Cancelled";
  paymentType: "Immediate" | "Credit";
}

export default function Billing() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [formData, setFormData] = useState<Partial<Invoice>>({
    invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    date: new Date().toISOString().split('T')[0],
    customerName: "",
    totalAmount: 0,
    amountPaid: 0,
    status: "Unpaid",
    paymentType: "Credit"
  });

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'invoices'), (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Invoice[];
      setInvoices(data.sort((a, b) => b.date.localeCompare(a.date)));
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'invoices'));
    return unsub;
  }, []);

  const filteredInvoices = invoices.filter(invoice => 
    invoice.invoiceNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    invoice.customerName?.toLowerCase().includes(searchQuery.toLowerCase())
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

  const handleOpenModal = (invoice?: Invoice) => {
    if (invoice) {
      setEditingInvoice(invoice);
      setFormData(invoice);
    } else {
      setEditingInvoice(null);
      setFormData({
        invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString().split('T')[0],
        customerName: "",
        totalAmount: 0,
        amountPaid: 0,
        status: "Unpaid",
        paymentType: "Credit"
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingInvoice) {
        await updateDocument('invoices', editingInvoice.id, formData);
      } else {
        await createDocument('invoices', formData);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving invoice:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this invoice?")) {
      try {
        await deleteDocument('invoices', id);
      } catch (error) {
        console.error("Error deleting invoice:", error);
      }
    }
  };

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
            Sales Register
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
          const balanceDue = (invoice.totalAmount || 0) - (invoice.amountPaid || 0);
          return (
            <TableRow key={invoice.id}>
              <TableCell className="font-mono font-bold text-[#2E4057]">
                {invoice.invoiceNumber}
              </TableCell>
              <TableCell className="text-slate-500">
                {formatDate(invoice.date)}
              </TableCell>
              <TableCell className="font-medium text-slate-900">
                {invoice.customerName}
              </TableCell>
              <TableCell className="font-bold">
                {formatCurrency(invoice.totalAmount || 0)}
              </TableCell>
              <TableCell className={balanceDue > 0 ? "text-red-600 font-bold" : "text-green-600"}>
                {formatCurrency(balanceDue)}
              </TableCell>
              <TableCell>
                {getStatusBadge(invoice.status)}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Edit" onClick={() => handleOpenModal(invoice)}>
                    <Edit2 size={16} />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600" title="Delete" onClick={() => handleDelete(invoice.id)}>
                    <Trash2 size={16} />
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
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Invoice</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormGroup label="Invoice Number">
              <Input 
                value={formData.invoiceNumber} 
                onChange={(e) => setFormData({...formData, invoiceNumber: e.target.value})}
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
          
          <FormGroup label="Customer Name">
            <Input 
              value={formData.customerName}
              onChange={(e) => setFormData({...formData, customerName: e.target.value})}
              placeholder="e.g. Raj Textiles"
            />
          </FormGroup>

          <div className="grid grid-cols-2 gap-4">
            <FormGroup label="Total Amount (₹)">
              <Input 
                type="number"
                value={formData.totalAmount}
                onChange={(e) => setFormData({...formData, totalAmount: Number(e.target.value)})}
              />
            </FormGroup>
            <FormGroup label="Amount Paid (₹)">
              <Input 
                type="number"
                value={formData.amountPaid}
                onChange={(e) => setFormData({...formData, amountPaid: Number(e.target.value)})}
              />
            </FormGroup>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormGroup label="Status">
              <Select 
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                options={[
                  { label: "Unpaid", value: "Unpaid" },
                  { label: "Paid", value: "Paid" },
                  { label: "Partial", value: "Partial" },
                  { label: "Cancelled", value: "Cancelled" }
                ]}
              />
            </FormGroup>
            <FormGroup label="Payment Type">
              <Select 
                value={formData.paymentType}
                onChange={(e) => setFormData({...formData, paymentType: e.target.value as any})}
                options={[
                  { label: "Credit", value: "Credit" },
                  { label: "Immediate", value: "Immediate" }
                ]}
              />
            </FormGroup>
          </div>
        </div>
      </Modal>
    </div>
  );
}
