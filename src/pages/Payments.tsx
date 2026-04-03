import React, { useState, useEffect } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { Button, Input } from "../components/ui";
import { Plus, Search, Filter, CreditCard, History, ArrowUpRight, ArrowDownRight, MoreVertical, Wallet, Landmark, Smartphone, FileText, Trash2, Edit2 } from "lucide-react";
import { Table, TableRow, TableCell } from "../components/ui/Table";
import { SearchInput } from "../components/ui/SearchInput";
import { Badge } from "../components/ui";
import { formatCurrency, formatDate } from "../lib/utils";
import { db, collection, onSnapshot, handleFirestoreError, OperationType } from "../firebase";
import { createDocument, updateDocument, deleteDocument } from "../lib/firestore";
import Modal from "../components/ui/Modal";
import { FormGroup } from "../components/ui/FormGroup";
import { Select } from "../components/ui/Select";

interface Payment {
  id: string;
  customerName: string;
  amount: number;
  date: string;
  mode: "Cash" | "Bank Transfer" | "UPI" | "Cheque";
  referenceNo: string;
  invoiceIds: string[];
}

export default function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [formData, setFormData] = useState<Partial<Payment>>({
    customerName: "",
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    mode: "Cash",
    referenceNo: "",
    invoiceIds: []
  });

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'payments'), (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Payment[];
      setPayments(data.sort((a, b) => b.date.localeCompare(a.date)));
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'payments'));
    return unsub;
  }, []);

  const filteredPayments = payments.filter(payment => 
    payment.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    payment.referenceNo?.toLowerCase().includes(searchQuery.toLowerCase())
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

  const handleOpenModal = (payment?: Payment) => {
    if (payment) {
      setEditingPayment(payment);
      setFormData(payment);
    } else {
      setEditingPayment(null);
      setFormData({
        customerName: "",
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        mode: "Cash",
        referenceNo: "",
        invoiceIds: []
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingPayment) {
        await updateDocument('payments', editingPayment.id, formData);
      } else {
        await createDocument('payments', formData);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving payment:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this payment record?")) {
      try {
        await deleteDocument('payments', id);
      } catch (error) {
        console.error("Error deleting payment:", error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Payments & Outstanding" 
        description="Record customer payments and track pending balances."
        action={
          <Button onClick={() => handleOpenModal()}>
            <Plus size={20} className="mr-2" />
            Record Payment
          </Button>
        }
      />

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex gap-2 w-full md:w-auto md:max-w-md">
          <SearchInput 
            placeholder="Search by customer or reference..." 
            value={searchQuery}
            onChange={(e: any) => setSearchQuery(e.target.value)}
          />
          <Button variant="outline" size="sm" className="px-3">
            <Filter size={20} />
          </Button>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <History size={18} className="mr-2" />
            Payment History
          </Button>
        </div>
      </div>

      <Table headers={["Customer", "Amount Received", "Date", "Mode", "Reference", "Invoices", "Actions"]}>
        {loading ? (
          <TableRow>
            <TableCell colSpan={7} className="text-center py-8 text-slate-500">Loading payments...</TableCell>
          </TableRow>
        ) : filteredPayments.length === 0 ? (
          <TableRow>
            <TableCell colSpan={7} className="text-center py-8 text-slate-500">No payments found.</TableCell>
          </TableRow>
        ) : filteredPayments.map((payment) => (
          <TableRow key={payment.id}>
            <TableCell className="font-medium text-slate-900">
              {payment.customerName}
            </TableCell>
            <TableCell className="font-bold text-green-600">
              {formatCurrency(payment.amount || 0)}
            </TableCell>
            <TableCell className="text-slate-500">
              {formatDate(payment.date)}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                {getModeIcon(payment.mode)}
                <span className="text-sm font-medium">{payment.mode}</span>
              </div>
            </TableCell>
            <TableCell className="text-slate-500 font-mono text-xs uppercase">
              {payment.referenceNo || "N/A"}
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {payment.invoiceIds?.map(id => (
                  <Badge key={id} variant="default" className="text-[10px] py-0 px-1.5">{id}</Badge>
                ))}
              </div>
            </TableCell>
            <TableCell>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Edit" onClick={() => handleOpenModal(payment)}>
                  <Edit2 size={16} />
                </Button>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600" title="Delete" onClick={() => handleDelete(payment.id)}>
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
        title={editingPayment ? "Edit Payment" : "Record New Payment"}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Payment</Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormGroup label="Customer Name">
            <Input 
              value={formData.customerName} 
              onChange={(e) => setFormData({...formData, customerName: e.target.value})}
              placeholder="e.g. Raj Textiles"
            />
          </FormGroup>

          <div className="grid grid-cols-2 gap-4">
            <FormGroup label="Amount Received (₹)">
              <Input 
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: Number(e.target.value)})}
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
                value={formData.referenceNo}
                onChange={(e) => setFormData({...formData, referenceNo: e.target.value})}
                placeholder="e.g. TXN-123456"
              />
            </FormGroup>
          </div>

          <FormGroup label="Invoice IDs (Comma separated)">
            <Input 
              value={formData.invoiceIds?.join(", ")}
              onChange={(e) => setFormData({...formData, invoiceIds: e.target.value.split(",").map(s => s.trim()).filter(s => s !== "")})}
              placeholder="e.g. INV-2026-0001, INV-2026-0002"
            />
          </FormGroup>
        </div>
      </Modal>
    </div>
  );
}
