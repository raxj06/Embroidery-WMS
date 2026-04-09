import React, { useState, useEffect } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { Button, Input } from "../components/ui";
import { Plus, Search, Filter, Truck, ShoppingCart, Trash2, CheckCircle, Clock, XCircle, Edit2, Package, Hash, Calendar } from "lucide-react";
import { Table, TableRow, TableCell } from "../components/ui/Table";
import { SearchInput } from "../components/ui/SearchInput";
import { Badge } from "../components/ui";
import { formatCurrency, formatDate } from "../lib/utils";
import { createDocument, updateDocument, deleteDocument } from "../lib/firestore";
import { useItems, useStockMovements, recordStockMovement, deletePurchaseBill } from "../lib/inventory-hooks";
import { useSuppliers } from "../lib/supplier-hooks";
import Modal from "../components/ui/Modal";
import { FormGroup } from "../components/ui/FormGroup";
import { Select } from "../components/ui/Select";

export default function Purchases() {
  const { data: inventoryItems = [] } = useItems();
  const { data: suppliers = [] } = useSuppliers();
  const { data: stockMovements = [], loading } = useStockMovements();
  
  // Filter for unique bill numbers to show a "Bills" list
  const bills = stockMovements
    .filter(m => m.type === 'Purchase' && m.bill_number)
    .reduce((acc: any[], current) => {
      const exists = acc.find(b => b.bill_number === current.bill_number);
      if (!exists) {
        // Find all movements for this bill to calculate total
        const billMovements = stockMovements.filter(m => m.bill_number === current.bill_number);
        const total = billMovements.reduce((sum, m) => sum + ((m.quantity || 0) * (m.unit_price || 0)), 0);
        const supplier = suppliers.find(s => s.id === current.supplier_id);
        
        acc.push({
          id: current.id,
          bill_number: current.bill_number,
          date: current.date,
          supplier_id: current.supplier_id,
          supplier_name: supplier?.name || "Unknown Supplier",
          total_amount: total,
          item_count: billMovements.length
        });
      }
      return acc;
    }, []);

  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [originalSupplierId, setOriginalSupplierId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<any>({
    bill_number: "",
    date: new Date().toISOString().split('T')[0],
    supplier_id: "",
    items: [{ item_id: "", name: "", quantity: 1, unit_price: 0, amount: 0 }],
    notes: ""
  });

  const calculateTotal = (currentItems: any[]) => {
    return currentItems.reduce((sum: number, item: any) => sum + (item.amount || 0), 0);
  };

  const getNextBillNumber = () => {
    const purchaseBills = stockMovements
      .filter(m => m.type === 'Purchase' && m.bill_number)
      .map(m => {
        const match = m.bill_number.match(/\d+$/);
        return match ? parseInt(match[0]) : 0;
      })
      .filter(num => !isNaN(num));
    
    const maxNum = purchaseBills.length > 0 ? Math.max(0, ...purchaseBills) : 0;
    const nextNum = maxNum + 1;
    return `BILL-${nextNum.toString().padStart(3, '0')}`;
  };

  const handleOpenModal = () => {
    setIsEditing(null);
    setOriginalSupplierId(null);
    const nextBill = getNextBillNumber();
    setFormData({
      bill_number: nextBill,
      date: new Date().toISOString().split('T')[0],
      supplier_id: "",
      items: [{ item_id: "", name: "", quantity: 1, unit_price: 0, amount: 0 }],
      notes: ""
    });
    setIsModalOpen(true);
  };

  const handleEdit = (bill: any) => {
    // Find all movements for this bill
    const billMovements = stockMovements.filter(m => m.bill_number === bill.bill_number && m.supplier_id === bill.supplier_id);
    
    setFormData({
      bill_number: bill.bill_number,
      date: new Date(bill.date).toISOString().split('T')[0],
      supplier_id: bill.supplier_id,
      items: billMovements.map(m => ({
        item_id: m.item_id,
        name: inventoryItems.find(i => i.id === m.item_id)?.name || "Unknown Item",
        quantity: m.quantity,
        unit_price: m.unit_price,
        amount: (m.quantity || 0) * (m.unit_price || 0)
      })),
      notes: "" // Notes aren't stored in movements currently
    });
    
    setIsEditing(bill.bill_number);
    setOriginalSupplierId(bill.supplier_id);
    setIsModalOpen(true);
  };

  const handleDelete = async (bill: any) => {
    if (!window.confirm(`Are you sure you want to delete Bill ${bill.bill_number}? This will revert stock levels and supplier balance.`)) {
      return;
    }

    try {
      await deletePurchaseBill(bill.bill_number, bill.supplier_id);
      // Data will refresh via useStockMovements hook
    } catch (error) {
      console.error("Error deleting bill:", error);
      alert("Failed to delete bill.");
    }
  };

  const handleAddItem = () => {
    const newItems = [...formData.items, { item_id: "", name: "", quantity: 1, unit_price: 0, amount: 0 }];
    setFormData({ ...formData, items: newItems });
  };

  const handleRemoveItem = (index: number) => {
    if (formData.items.length <= 1) return;
    const newItems = formData.items.filter((_: any, i: number) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...formData.items];
    const item = { ...newItems[index], [field]: value };
    
    if (field === 'item_id') {
      const selectedItem = inventoryItems.find(i => i.id === value);
      if (selectedItem) {
        item.name = selectedItem.name;
        item.unit_price = selectedItem.purchase_cost || 0;
      }
    }
    
    item.amount = (item.quantity || 0) * (item.unit_price || 0);
    newItems[index] = item;
    setFormData({ ...formData, items: newItems });
  };

  const handleSave = async () => {
    if (!formData.supplier_id || !formData.bill_number) {
      alert("Please enter bill number and select a supplier.");
      return;
    }
    
    try {
      // If editing, delete the old entries first to revert stock/balance correctly
      if (isEditing && originalSupplierId) {
        await deletePurchaseBill(isEditing, originalSupplierId);
      }

      // Record stock movement for each item
      for (const item of formData.items) {
        if (!item.item_id) continue;
        
        await recordStockMovement(
          item.item_id,
          'Purchase',
          Number(item.quantity) || 0,
          `Bill Entry: ${formData.bill_number}`,
          undefined,
          Number(item.unit_price) || 0,
          formData.supplier_id,
          formData.bill_number,
          formData.date
        );
      }
      setIsModalOpen(false);
      setIsEditing(null);
      setOriginalSupplierId(null);
    } catch (error) {
      console.error("Error saving purchase bill:", error);
      alert("Failed to save purchase bill.");
    }
  };

  const filteredBills = bills.filter(bill => 
    bill.bill_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    bill.supplier_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Purchase Bills" 
        description="Record and track stock inward from your suppliers."
        action={
          <Button onClick={handleOpenModal}>
            <Plus size={20} className="mr-2" />
            New Purchase Entry
          </Button>
        }
      />

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <SearchInput 
          placeholder="Search by bill number or supplier..." 
          value={searchQuery}
          onChange={(e: any) => setSearchQuery(e.target.value)}
        />
      </div>

      <Table headers={["Bill Number", "Date", "Supplier", "Items", "Total Amount", "Actions"]}>
        {loading ? (
          <TableRow>
            <TableCell colSpan={6} className="text-center py-8 text-slate-500">Loading purchases...</TableCell>
          </TableRow>
        ) : filteredBills.length === 0 ? (
          <TableRow>
            <TableCell colSpan={6} className="text-center py-8 text-slate-500">No purchase entries found.</TableCell>
          </TableRow>
        ) : filteredBills.map((bill) => (
          <TableRow key={`${bill.bill_number}-${bill.supplier_id}`}>
            <TableCell className="font-mono font-bold text-slate-700">{bill.bill_number}</TableCell>
            <TableCell>{formatDate(bill.date)}</TableCell>
            <TableCell className="font-medium">{bill.supplier_name}</TableCell>
            <TableCell>
              <Badge variant="default" className="bg-slate-100 text-slate-600">
                {bill.item_count} {bill.item_count === 1 ? 'Item' : 'Items'}
              </Badge>
            </TableCell>
            <TableCell className="font-bold text-slate-900">{formatCurrency(bill.total_amount)}</TableCell>
            <TableCell>
              <div className="flex items-center justify-end gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => handleEdit(bill)}
                  className="h-8 w-8 p-0 text-slate-400 hover:text-blue-600"
                  title="Edit Bill"
                >
                  <Edit2 size={16} />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => handleDelete(bill)}
                  className="h-8 w-8 p-0 text-slate-400 hover:text-red-600"
                  title="Delete Bill"
                >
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
        title={isEditing ? "Edit Purchase Entry" : "New Purchase Entry"}
        size="lg"
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormGroup label="Bill Number">
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <Input 
                  className="pl-9"
                  placeholder="e.g. BILL-001"
                  value={formData.bill_number} 
                  onChange={(e) => setFormData({...formData, bill_number: e.target.value})}
                />
              </div>
            </FormGroup>
            <FormGroup label="Date">
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <Input 
                  type="date"
                  className="pl-9"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                />
              </div>
            </FormGroup>
            <FormGroup label="Supplier">
              <Select 
                value={formData.supplier_id}
                onChange={(e) => setFormData({...formData, supplier_id: e.target.value})}
                options={[
                  { label: "Select Supplier", value: "" },
                  ...suppliers.map(s => ({ label: s.name, value: s.id }))
                ]}
              />
            </FormGroup>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <Package size={16} /> Bill Items
              </h3>
              <Button variant="outline" size="sm" onClick={handleAddItem}>
                <Plus size={16} className="mr-1" /> Add Item
              </Button>
            </div>

            <div className="border rounded-xl overflow-hidden">
              <Table headers={["Item", "Quantity", "Unit Price", "Total", ""]}>
                {formData.items.map((item: any, index: number) => (
                  <TableRow key={index}>
                    <TableCell className="w-1/3">
                      <Select 
                        value={item.item_id}
                        onChange={(e) => handleItemChange(index, 'item_id', e.target.value)}
                        options={[
                          { label: "Select Item", value: "" },
                          ...inventoryItems.map(i => ({ label: i.name, value: i.id }))
                        ]}
                      />
                    </TableCell>
                    <TableCell>
                      <Input 
                        type="number" 
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)}
                      />
                    </TableCell>
                    <TableCell>
                      <Input 
                        type="number" 
                        value={item.unit_price}
                        onChange={(e) => handleItemChange(index, 'unit_price', parseFloat(e.target.value) || 0)}
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(item.amount)}
                    </TableCell>
                    <TableCell>
                      <button 
                        onClick={() => handleRemoveItem(index)}
                        className="text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </Table>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl flex justify-between items-center border border-slate-200">
              <span className="text-slate-600 font-medium">Grand Total</span>
              <span className="text-xl font-bold text-slate-900">{formatCurrency(calculateTotal(formData.items))}</span>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} className="px-8 font-bold">
              {isEditing ? "Update Purchase Entry" : "Save Purchase Entry"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
