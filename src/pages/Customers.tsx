import React, { useState, useEffect } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { Button, Input } from "../components/ui";
import { Plus, Search, Filter, Users, History, ArrowUpRight, ArrowDownRight, MoreVertical, Phone, MapPin, CreditCard, Trash2, Edit2 } from "lucide-react";
import { Table, TableRow, TableCell } from "../components/ui/Table";
import { SearchInput } from "../components/ui/SearchInput";
import { Badge } from "../components/ui";
import { formatCurrency } from "../lib/utils";
import { createDocument, updateDocument, deleteDocument } from "../lib/firestore";
import { useCustomers } from "../lib/customer-hooks";
import { useInvoices } from "../lib/billing-hooks";
import { Customer } from "../types";
import Modal from "../components/ui/Modal";
import { FormGroup } from "../components/ui/FormGroup";

export default function Customers() {
  const { data: customers = [], loading: customersLoading } = useCustomers();
  const { data: allInvoices = [], loading: invoicesLoading } = useInvoices();
  const loading = customersLoading || invoicesLoading;
  
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any | null>(null);
  const [formData, setFormData] = useState<any>({
    name: "",
    phone: "",
    address: "",
    gstin: "",
    total_outstanding: 0,
    credit_limit: 50000,
    credit_period: 30
  });

  const filteredCustomers = customers.filter(customer => 
    customer.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.phone?.includes(searchQuery)
  );

  const handleOpenModal = (customer?: any) => {
    if (customer) {
      setEditingCustomer(customer);
      setFormData(customer);
    } else {
      setEditingCustomer(null);
      setFormData({
        name: "",
        phone: "",
        address: "",
        gstin: "",
        total_outstanding: 0,
        credit_limit: 50000,
        credit_period: 30
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingCustomer) {
        await updateDocument('customers', editingCustomer.id, formData);
      } else {
        await createDocument('customers', formData);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving customer:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      try {
        await deleteDocument('customers', id);
      } catch (error) {
        console.error("Error deleting customer:", error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Customers" 
        description="Manage your wholesale customer database and credit history."
        action={
          <Button onClick={() => handleOpenModal()}>
            <Plus size={20} className="mr-2" />
            Add Customer
          </Button>
        }
      />

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex gap-2 w-full md:w-auto md:max-w-md">
          <SearchInput 
            placeholder="Search by name or phone..." 
            value={searchQuery}
            onChange={(e: any) => setSearchQuery(e.target.value)}
          />
          <Button variant="outline" size="sm" className="px-3">
            <Filter size={20} />
          </Button>
        </div>

        <div className="flex gap-4 text-sm font-medium text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span>Overdue</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500" />
            <span>Due Soon</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span>Within Period</span>
          </div>
        </div>
      </div>

      <Table headers={["Customer Name", "Contact", "GSTIN", "Outstanding", "Credit Limit", "Status", "Actions"]}>
        {loading ? (
          <TableRow>
            <TableCell colSpan={7} className="text-center py-8 text-slate-500">Loading customers...</TableCell>
          </TableRow>
        ) : filteredCustomers.length === 0 ? (
          <TableRow>
            <TableCell colSpan={7} className="text-center py-8 text-slate-500">No customers found.</TableCell>
          </TableRow>
        ) : filteredCustomers.map((customer) => {
          // Calculate dynamic outstanding balance
          const customerInvoices = allInvoices.filter(inv => inv.customer_id === customer.id);
          const totalOutstanding = customerInvoices.reduce((sum, inv) => {
            if (inv.status === 'Cancelled') return sum;
            const balance = (Number(inv.total_amount) || 0) - (Number(inv.amount_paid) || 0);
            return sum + (balance > 0 ? balance : 0);
          }, 0);

          const isOverdue = totalOutstanding > (customer.credit_limit || 0) * 0.8;
          
          return (
            <TableRow key={customer.id}>
              <TableCell>
                <div className="flex flex-col">
                  <span className="font-bold text-slate-900">{customer.name}</span>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin size={12} /> {customer.address}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span className="text-slate-700 flex items-center gap-1">
                    <Phone size={14} /> {customer.phone}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-slate-500 font-mono text-xs uppercase">
                {customer.gstin || "N/A"}
              </TableCell>
              <TableCell className="font-bold text-[#2E4057]">
                {formatCurrency(totalOutstanding)}
              </TableCell>
              <TableCell className="text-slate-500">
                {formatCurrency(customer.credit_limit || 0)}
              </TableCell>
              <TableCell>
                {isOverdue ? (
                  <Badge variant="danger">Overdue</Badge>
                ) : (
                  <Badge variant="success">Good</Badge>
                )}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Edit" onClick={() => handleOpenModal(customer)}>
                    <Edit2 size={16} />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600" title="Delete" onClick={() => handleDelete(customer.id)}>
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
        title={editingCustomer ? "Edit Customer" : "Add New Customer"}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Customer</Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormGroup label="Customer Name">
            <Input 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="e.g. Raj Textiles"
            />
          </FormGroup>
          
          <div className="grid grid-cols-2 gap-4">
            <FormGroup label="Phone Number">
              <Input 
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                placeholder="e.g. 9876543210"
              />
            </FormGroup>
            <FormGroup label="GSTIN (Optional)">
              <Input 
                value={formData.gstin}
                onChange={(e) => setFormData({...formData, gstin: e.target.value})}
                placeholder="e.g. 24AAAAA0000A1Z5"
              />
            </FormGroup>
          </div>

          <FormGroup label="Address">
            <Input 
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              placeholder="e.g. GIDC, Ahmedabad"
            />
          </FormGroup>

          <div className="grid grid-cols-2 gap-4">
            <FormGroup label="Credit Limit (₹)">
              <Input 
                type="number"
                value={formData.credit_limit}
                onChange={(e) => setFormData({...formData, credit_limit: Number(e.target.value)})}
              />
            </FormGroup>
            <FormGroup label="Credit Period (Days)">
              <Input 
                type="number"
                value={formData.credit_period}
                onChange={(e) => setFormData({...formData, credit_period: Number(e.target.value)})}
              />
            </FormGroup>
          </div>
        </div>
      </Modal>
    </div>
  );
}
