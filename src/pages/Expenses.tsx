import React, { useState, useEffect } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { Button, Input } from "../components/ui";
import { Plus, Search, Filter, Wallet, History, ArrowUpRight, ArrowDownRight, MoreVertical, Coffee, Users, Truck, Zap, Wrench, PenTool, HelpCircle, Trash2, Edit2 } from "lucide-react";
import { Table, TableRow, TableCell } from "../components/ui/Table";
import { SearchInput } from "../components/ui/SearchInput";
import { Badge } from "../components/ui";
import { formatCurrency, formatDate } from "../lib/utils";
import { db, collection, onSnapshot, handleFirestoreError, OperationType } from "../firebase";
import { createDocument, updateDocument, deleteDocument } from "../lib/firestore";
import Modal from "../components/ui/Modal";
import { FormGroup } from "../components/ui/FormGroup";
import { Select } from "../components/ui/Select";

interface Expense {
  id: string;
  date: string;
  category: string;
  amount: number;
  description: string;
}

const EXPENSE_CATEGORIES = [
  "Food & Refreshments",
  "Labour / Daily Wages",
  "Transport & Delivery",
  "Electricity & Utilities",
  "Machine Maintenance",
  "Office & Stationery",
  "Other"
];

export default function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [formData, setFormData] = useState<Partial<Expense>>({
    date: new Date().toISOString().split('T')[0],
    category: "Food & Refreshments",
    amount: 0,
    description: ""
  });

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'expenses'), (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Expense[];
      setExpenses(data.sort((a, b) => b.date.localeCompare(a.date)));
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'expenses'));
    return unsub;
  }, []);

  const filteredExpenses = expenses.filter(expense => 
    expense.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    expense.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Food & Refreshments": return <Coffee size={14} className="text-orange-600" />;
      case "Labour / Daily Wages": return <Users size={14} className="text-blue-600" />;
      case "Transport & Delivery": return <Truck size={14} className="text-purple-600" />;
      case "Electricity & Utilities": return <Zap size={14} className="text-yellow-600" />;
      case "Machine Maintenance": return <Wrench size={14} className="text-red-600" />;
      case "Office & Stationery": return <PenTool size={14} className="text-slate-600" />;
      default: return <HelpCircle size={14} className="text-slate-400" />;
    }
  };

  const handleOpenModal = (expense?: Expense) => {
    if (expense) {
      setEditingExpense(expense);
      setFormData(expense);
    } else {
      setEditingExpense(null);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        category: "Food & Refreshments",
        amount: 0,
        description: ""
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingExpense) {
        await updateDocument('expenses', editingExpense.id, formData);
      } else {
        await createDocument('expenses', formData);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving expense:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      try {
        await deleteDocument('expenses', id);
      } catch (error) {
        console.error("Error deleting expense:", error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Expenses" 
        description="Log your daily business expenses to track your cash flow."
        action={
          <Button onClick={() => handleOpenModal()}>
            <Plus size={20} className="mr-2" />
            Add Expense
          </Button>
        }
      />

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex gap-2 w-full md:w-auto md:max-w-md">
          <SearchInput 
            placeholder="Search by category or description..." 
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
            Category Summary
          </Button>
        </div>
      </div>

      <Table headers={["Date", "Category", "Description", "Amount", "Actions"]}>
        {loading ? (
          <TableRow>
            <TableCell colSpan={5} className="text-center py-8 text-slate-500">Loading expenses...</TableCell>
          </TableRow>
        ) : filteredExpenses.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5} className="text-center py-8 text-slate-500">No expenses found.</TableCell>
          </TableRow>
        ) : filteredExpenses.map((expense) => (
          <TableRow key={expense.id}>
            <TableCell className="text-slate-500">
              {formatDate(expense.date)}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                {getCategoryIcon(expense.category)}
                <span className="text-sm font-medium">{expense.category}</span>
              </div>
            </TableCell>
            <TableCell className="text-slate-700 max-w-xs truncate">
              {expense.description || "N/A"}
            </TableCell>
            <TableCell className="font-bold text-red-600">
              {formatCurrency(expense.amount)}
            </TableCell>
            <TableCell>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleOpenModal(expense)}>
                  <Edit2 size={16} />
                </Button>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600" onClick={() => handleDelete(expense.id)}>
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
        title={editingExpense ? "Edit Expense" : "Add New Expense"}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Expense</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormGroup label="Date">
              <Input 
                type="date"
                value={formData.date} 
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </FormGroup>
            <FormGroup label="Amount (₹)">
              <Input 
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: Number(e.target.value)})}
              />
            </FormGroup>
          </div>
          
          <FormGroup label="Category">
            <Select 
              value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value})}
              options={EXPENSE_CATEGORIES.map(cat => ({ label: cat, value: cat }))}
            />
          </FormGroup>

          <FormGroup label="Description">
            <Input 
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="e.g. Lunch for 5 workers"
            />
          </FormGroup>
        </div>
      </Modal>
    </div>
  );
}
