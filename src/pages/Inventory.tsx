import React, { useState, useEffect } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { Button, Input } from "../components/ui";
import { Plus, Search, Filter, Package, History, ArrowUpRight, ArrowDownRight, MoreVertical, Trash2, Edit2 } from "lucide-react";
import { Table, TableRow, TableCell } from "../components/ui/Table";
import { SearchInput } from "../components/ui/SearchInput";
import { Badge } from "../components/ui";
import { formatCurrency, formatDate } from "../lib/utils";
import { db, collection, onSnapshot, handleFirestoreError, OperationType } from "../firebase";
import { createDocument, updateDocument, deleteDocument } from "../lib/firestore";
import Modal from "../components/ui/Modal";
import { FormGroup } from "../components/ui/FormGroup";
import { Select } from "../components/ui/Select";

interface InventoryItem {
  id: string;
  name: string;
  category: "Raw Material" | "Finished Good";
  unit: string;
  currentStock: number;
  purchaseCost?: number;
  sellingPrice?: number;
  minStockAlert: number;
}

export default function Inventory() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"all" | "raw" | "finished">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [formData, setFormData] = useState<Partial<InventoryItem>>({
    name: "",
    category: "Raw Material",
    unit: "piece",
    currentStock: 0,
    purchaseCost: 0,
    sellingPrice: 0,
    minStockAlert: 5
  });

  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [stockFormData, setStockFormData] = useState({
    itemId: "",
    itemName: "",
    type: "Purchase" as "Purchase" | "Production" | "Adjustment",
    quantity: 0,
    reason: ""
  });

  const [isStockHistoryOpen, setIsStockHistoryOpen] = useState(false);
  const [stockMovements, setStockMovements] = useState<any[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'items'), (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as InventoryItem[];
      setItems(data);
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'items'));
    return unsub;
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'stock_movements'), (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a: any, b: any) => b.date.localeCompare(a.date));
      setStockMovements(data);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'stock_movements'));
    return unsub;
  }, []);

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === "all" || 
      (activeTab === "raw" && item.category === "Raw Material") ||
      (activeTab === "finished" && item.category === "Finished Good");
    return matchesSearch && matchesTab;
  });

  const handleOpenModal = (item?: InventoryItem) => {
    if (item) {
      setEditingItem(item);
      setFormData(item);
    } else {
      setEditingItem(null);
      setFormData({
        name: "",
        category: "Raw Material",
        unit: "piece",
        currentStock: 0,
        purchaseCost: 0,
        sellingPrice: 0,
        minStockAlert: 5
      });
    }
    setIsModalOpen(true);
  };

  const handleOpenStockModal = (item: InventoryItem) => {
    setStockFormData({
      itemId: item.id,
      itemName: item.name,
      type: item.category === "Raw Material" ? "Purchase" : "Production",
      quantity: 0,
      reason: ""
    });
    setIsStockModalOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingItem) {
        await updateDocument('items', editingItem.id, formData);
      } else {
        await createDocument('items', formData);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving item:", error);
    }
  };

  const handleStockSave = async () => {
    try {
      const item = items.find(i => i.id === stockFormData.itemId);
      if (!item) return;

      const newStock = item.currentStock + stockFormData.quantity;
      
      // Update item stock
      await updateDocument('items', item.id, { currentStock: newStock });
      
      // Record movement
      await createDocument('stock_movements', {
        itemId: item.id,
        itemName: item.name,
        type: stockFormData.type,
        quantity: stockFormData.quantity,
        date: new Date().toISOString(),
        reason: stockFormData.reason
      });

      setIsStockModalOpen(false);
    } catch (error) {
      console.error("Error saving stock entry:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      try {
        await deleteDocument('items', id);
      } catch (error) {
        console.error("Error deleting item:", error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Inventory" 
        description="Track your raw materials and finished goods stock levels."
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsStockHistoryOpen(true)}>
              <History size={20} className="mr-2" />
              Stock History
            </Button>
            <Button onClick={() => handleOpenModal()}>
              <Plus size={20} className="mr-2" />
              Add Item
            </Button>
          </div>
        }
      />

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex bg-slate-100 p-1 rounded-lg w-full md:w-auto">
          <button 
            onClick={() => setActiveTab("all")}
            className={`flex-1 md:flex-none px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "all" ? "bg-white text-[#2E4057] shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            All Items
          </button>
          <button 
            onClick={() => setActiveTab("raw")}
            className={`flex-1 md:flex-none px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "raw" ? "bg-white text-[#2E4057] shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            Raw Materials
          </button>
          <button 
            onClick={() => setActiveTab("finished")}
            className={`flex-1 md:flex-none px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "finished" ? "bg-white text-[#2E4057] shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            Finished Goods
          </button>
        </div>

        <div className="flex gap-2 w-full md:w-auto md:max-w-xs">
          <SearchInput 
            placeholder="Search items..." 
            value={searchQuery}
            onChange={(e: any) => setSearchQuery(e.target.value)}
          />
          <Button variant="outline" size="sm" className="px-3">
            <Filter size={20} />
          </Button>
        </div>
      </div>

      <Table headers={["Item Name", "Category", "Stock", "Unit", "Unit Price", "Total Value", "Status", "Actions"]}>
        {loading ? (
          <TableRow>
            <TableCell colSpan={8} className="text-center py-8 text-slate-500">Loading inventory...</TableCell>
          </TableRow>
        ) : filteredItems.length === 0 ? (
          <TableRow>
            <TableCell colSpan={8} className="text-center py-8 text-slate-500">No items found.</TableCell>
          </TableRow>
        ) : filteredItems.map((item) => {
          const isLowStock = item.currentStock <= (item.minStockAlert || 0);
          const unitPrice = item.category === "Raw Material" ? (item.purchaseCost || 0) : (item.sellingPrice || 0);
          const totalValue = item.currentStock * unitPrice;
          
          return (
            <TableRow key={item.id}>
              <TableCell className="font-medium text-slate-900">{item.name}</TableCell>
              <TableCell>
                <Badge variant={item.category === "Raw Material" ? "default" : "success"}>
                  {item.category}
                </Badge>
              </TableCell>
              <TableCell className={isLowStock ? "text-red-600 font-bold" : "text-slate-700"}>
                {item.currentStock}
              </TableCell>
              <TableCell className="text-slate-500">{item.unit}</TableCell>
              <TableCell className="text-slate-600">
                {formatCurrency(unitPrice)}
              </TableCell>
              <TableCell className="font-bold text-[#2E4057]">
                {formatCurrency(totalValue)}
              </TableCell>
              <TableCell>
                {isLowStock ? (
                  <Badge variant="danger">Low Stock</Badge>
                ) : (
                  <Badge variant="success">In Stock</Badge>
                )}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-[#048A81]" title="Stock Entry" onClick={() => handleOpenStockModal(item)}>
                    <ArrowUpRight size={16} />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Edit Item" onClick={() => handleOpenModal(item)}>
                    <Edit2 size={16} />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600" title="Delete Item" onClick={() => handleDelete(item.id)}>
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
        title={editingItem ? "Edit Item" : "Add New Item"}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Item</Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormGroup label="Item Name">
            <Input 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="e.g. Red Embroidery Thread"
            />
          </FormGroup>
          
          <div className="grid grid-cols-2 gap-4">
            <FormGroup label="Category">
              <Select 
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value as any})}
                options={[
                  { label: "Raw Material", value: "Raw Material" },
                  { label: "Finished Good", value: "Finished Good" }
                ]}
              />
            </FormGroup>
            <FormGroup label="Unit">
              <Input 
                value={formData.unit}
                onChange={(e) => setFormData({...formData, unit: e.target.value})}
                placeholder="e.g. roll, meter, piece"
              />
            </FormGroup>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormGroup label="Current Stock">
              <Input 
                type="number"
                value={formData.currentStock}
                onChange={(e) => setFormData({...formData, currentStock: Number(e.target.value)})}
              />
            </FormGroup>
            <FormGroup label="Min Stock Alert">
              <Input 
                type="number"
                value={formData.minStockAlert}
                onChange={(e) => setFormData({...formData, minStockAlert: Number(e.target.value)})}
              />
            </FormGroup>
          </div>

          {formData.category === "Raw Material" ? (
            <FormGroup label={`Purchase Cost (per ${formData.unit || 'unit'}) (₹)`}>
              <Input 
                type="number"
                value={formData.purchaseCost}
                onChange={(e) => setFormData({...formData, purchaseCost: Number(e.target.value)})}
              />
            </FormGroup>
          ) : (
            <FormGroup label={`Selling Price (per ${formData.unit || 'unit'}) (₹)`}>
              <Input 
                type="number"
                value={formData.sellingPrice}
                onChange={(e) => setFormData({...formData, sellingPrice: Number(e.target.value)})}
              />
            </FormGroup>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        title={`Stock Entry: ${stockFormData.itemName}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsStockModalOpen(false)}>Cancel</Button>
            <Button onClick={handleStockSave}>Update Stock</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormGroup label="Entry Type">
              <Select 
                value={stockFormData.type}
                onChange={(e) => setStockFormData({...stockFormData, type: e.target.value as any})}
                options={[
                  { label: "Purchase (Stock In)", value: "Purchase" },
                  { label: "Production (Stock In)", value: "Production" },
                  { label: "Adjustment", value: "Adjustment" }
                ]}
              />
            </FormGroup>
            <FormGroup label="Quantity (Use - for Stock Out)">
              <Input 
                type="number"
                value={stockFormData.quantity}
                onChange={(e) => setStockFormData({...stockFormData, quantity: Number(e.target.value)})}
                placeholder="e.g. 50"
              />
            </FormGroup>
          </div>
          <FormGroup label="Reason / Notes">
            <Input 
              value={stockFormData.reason}
              onChange={(e) => setStockFormData({...stockFormData, reason: e.target.value})}
              placeholder="e.g. New shipment arrived"
            />
          </FormGroup>
          <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-600">
            Current stock will be updated from <strong>{items.find(i => i.id === stockFormData.itemId)?.currentStock}</strong> to <strong>{(items.find(i => i.id === stockFormData.itemId)?.currentStock || 0) + stockFormData.quantity}</strong>.
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isStockHistoryOpen}
        onClose={() => setIsStockHistoryOpen(false)}
        title="Stock Movement History"
        footer={<Button onClick={() => setIsStockHistoryOpen(false)}>Close</Button>}
      >
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {stockMovements.length === 0 ? (
            <div className="text-center py-8 text-slate-500">No stock movements recorded yet.</div>
          ) : (
            <div className="space-y-3">
              {stockMovements.map((move) => (
                <div key={move.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-start">
                  <div>
                    <div className="font-bold text-slate-900">{move.itemName}</div>
                    <div className="text-xs text-slate-500">{formatDate(move.date)} • {move.type}</div>
                    {move.reason && <div className="text-sm text-slate-600 mt-1 italic">"{move.reason}"</div>}
                  </div>
                  <div className={`font-bold ${move.quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {move.quantity > 0 ? '+' : ''}{move.quantity}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
