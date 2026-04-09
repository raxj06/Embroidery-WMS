import React, { useState, useEffect } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { Button, Input } from "../components/ui";
import { Plus, Filter, History, ArrowUpRight, ArrowDownRight, Edit2, Trash2 } from "lucide-react";
import { Table, TableRow, TableCell } from "../components/ui/Table";
import { SearchInput } from "../components/ui/SearchInput";
import { Badge } from "../components/ui";
import { formatCurrency, formatDate } from "../lib/utils";
import { createDocument, updateDocument, deleteDocument } from "../lib/firestore";
import { useItems, useStockMovements, recordStockMovement } from "../lib/inventory-hooks";
import Modal from "../components/ui/Modal";
import { FormGroup } from "../components/ui/FormGroup";
import { Select } from "../components/ui/Select";
import { Item as InventoryItem } from "../types";
import { useSuppliers } from "../lib/supplier-hooks";
import { cn } from "../lib/utils";

export default function Inventory() {
  const { data: items = [], loading: loadingItems } = useItems();
  const { data: stockMovements = [], loading: loadingMovements } = useStockMovements();
  const { data: suppliers = [] } = useSuppliers();
  const loading = loadingItems || loadingMovements;
  
  const [activeTab, setActiveTab] = useState<"all" | "raw" | "finished">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  
  const [formData, setFormData] = useState<Partial<InventoryItem>>({
    name: "",
    category: "Raw Material",
    unit: "piece",
    current_stock: 0,
    purchase_cost: 0,
    selling_price: 0,
    min_stock_alert: 5,
    supplier_id: ""
  });

  const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState(false);
  const [adjustmentFormData, setAdjustmentFormData] = useState({
    item_id: "",
    itemName: "",
    type: "Adjustment" as any,
    quantity: 0,
    reason: ""
  });

  const [isStockHistoryOpen, setIsStockHistoryOpen] = useState(false);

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
        current_stock: 0,
        purchase_cost: 0,
        selling_price: 0,
        min_stock_alert: 5,
        supplier_id: ""
      });
    }
    setIsModalOpen(true);
  };

  const handleOpenAdjustmentModal = (item: InventoryItem) => {
    setAdjustmentFormData({
      item_id: item.id,
      itemName: item.name,
      type: "Adjustment",
      quantity: item.current_stock || 0,
      reason: ""
    });
    setIsAdjustmentModalOpen(true);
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

  const handleAdjustmentSave = async () => {
    try {
      if (!adjustmentFormData.item_id) return;

      await recordStockMovement(
        adjustmentFormData.item_id,
        adjustmentFormData.type,
        adjustmentFormData.quantity,
        adjustmentFormData.reason || `${adjustmentFormData.type} update`
      );

      setIsAdjustmentModalOpen(false);
    } catch (error) {
      console.error("Error saving stock adjustment:", error);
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

      <Table headers={["Item Name", "Category", "Supplier", "Stock", "Unit", "Unit Price", "Total Value", "Status", "Actions"]}>
        {loading ? (
          <TableRow>
            <TableCell colSpan={8} className="text-center py-8 text-slate-500">Loading inventory...</TableCell>
          </TableRow>
        ) : filteredItems.length === 0 ? (
          <TableRow>
            <TableCell colSpan={8} className="text-center py-8 text-slate-500">No items found.</TableCell>
          </TableRow>
        ) : filteredItems.map((item) => {
          const isLowStock = item.current_stock <= (item.min_stock_alert || 0);
          const unitPrice = item.category === "Raw Material" ? (item.purchase_cost || 0) : (item.selling_price || 0);
          const totalValue = item.current_stock * unitPrice;
          
          return (
            <TableRow key={item.id}>
              <TableCell className="font-medium text-slate-900">{item.name}</TableCell>
              <TableCell>
                <Badge variant={item.category === "Raw Material" ? "default" : "success"}>
                  {item.category}
                </Badge>
              </TableCell>
              <TableCell className="text-slate-600">
                {suppliers.find(s => s.id === item.supplier_id)?.name || "-"}
              </TableCell>
              <TableCell className={isLowStock ? "text-red-600 font-bold" : "text-slate-700"}>
                {item.current_stock}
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
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-[#048A81]" title="Quick Adjust" onClick={() => handleOpenAdjustmentModal(item)}>
                    <Plus size={16} />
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
                value={formData.current_stock}
                onChange={(e) => setFormData({...formData, current_stock: Number(e.target.value)})}
              />
            </FormGroup>
            <FormGroup label="Min Stock Alert">
              <Input 
                type="number"
                value={formData.min_stock_alert}
                onChange={(e) => setFormData({...formData, min_stock_alert: Number(e.target.value)})}
              />
            </FormGroup>
          </div>

          {formData.category === "Raw Material" ? (
            <FormGroup label={`Purchase Cost (per ${formData.unit || 'unit'}) (₹)`}>
              <Input 
                type="number"
                value={formData.purchase_cost}
                onChange={(e) => setFormData({...formData, purchase_cost: Number(e.target.value)})}
              />
            </FormGroup>
          ) : (
            <FormGroup label={`Selling Price (per ${formData.unit || 'unit'}) (₹)`}>
              <Input 
                type="number"
                value={formData.selling_price}
                onChange={(e) => setFormData({...formData, selling_price: Number(e.target.value)})}
              />
            </FormGroup>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={isAdjustmentModalOpen}
        onClose={() => setIsAdjustmentModalOpen(false)}
        title={`Stock Adjustment: ${adjustmentFormData.itemName}`}
      >
        <div className="space-y-4">
          <FormGroup label="Adjustment Type">
            <Select 
              value={adjustmentFormData.type}
              onChange={(e) => setAdjustmentFormData({...adjustmentFormData, type: e.target.value})}
              options={[
                { label: "Manual Adjustment (Set Absolute)", value: "Adjustment" },
                { label: "Production (Add Finished Good)", value: "Production" }
              ]}
            />
          </FormGroup>
          <FormGroup label={adjustmentFormData.type === 'Adjustment' ? "New Stock Level" : "Quantity Produced"}>
            <Input 
              type="number" 
              value={adjustmentFormData.quantity} 
              onChange={(e) => setAdjustmentFormData({...adjustmentFormData, quantity: parseFloat(e.target.value) || 0})}
            />
          </FormGroup>
          <FormGroup label="Reason/Notes">
            <Input 
              placeholder="e.g. Stock count correction"
              value={adjustmentFormData.reason} 
              onChange={(e) => setAdjustmentFormData({...adjustmentFormData, reason: e.target.value})}
            />
          </FormGroup>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" onClick={() => setIsAdjustmentModalOpen(false)}>Cancel</Button>
            <Button onClick={handleAdjustmentSave}>Apply Adjustment</Button>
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
              {stockMovements.map((move) => {
                const item = items.find(i => i.id === move.item_id);
                return (
                  <div key={move.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-start">
                    <div>
                      <div className="font-bold text-slate-900">{item?.name || 'Unknown Item'}</div>
                      <div className="text-xs text-slate-500">{formatDate(move.date)} • {move.type}</div>
                      {move.reason && <div className="text-sm text-slate-600 mt-1 italic">"{move.reason}"</div>}
                    </div>
                    <div className={`font-bold ${move.quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {move.quantity > 0 ? '+' : ''}{move.quantity}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
