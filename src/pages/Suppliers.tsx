import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Phone, 
  Mail, 
  MapPin, 
  CreditCard, 
  History,
  MoreVertical,
  Edit2,
  Trash2,
  DollarSign
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Button, Input } from '../components/ui';
import { Table, TableRow, TableCell } from '../components/ui/Table';
import { useSuppliers, useSupplierPayments, recordSupplierPayment } from '../lib/supplier-hooks';
import { createDocument, updateDocument, deleteDocument } from '../lib/firestore';
import { Supplier, SupplierPayment, PaymentMode } from '../types';
import { formatCurrency } from '../lib/utils';
import Modal from '../components/ui/Modal';

export default function Suppliers() {
  const { data: suppliers, loading } = useSuppliers();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState<Partial<Supplier>>({
    name: '',
    phone: '',
    email: '',
    address: '',
    gstin: '',
    total_payable: 0
  });

  const [paymentData, setPaymentData] = useState<Partial<SupplierPayment>>({
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    mode: 'cash' as PaymentMode,
    notes: ''
  });

  const filteredSuppliers = suppliers?.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.phone.includes(searchTerm)
  );

  const handleSaveSupplier = async () => {
    try {
      if (editingSupplier) {
        await updateDocument('suppliers', editingSupplier.id, formData);
      } else {
        await createDocument('suppliers', { ...formData, total_payable: formData.total_payable || 0 });
      }
      setIsModalOpen(false);
      setEditingSupplier(null);
      setFormData({ name: '', phone: '', email: '', address: '', gstin: '', total_payable: 0 });
    } catch (error) {
      console.error("Error saving supplier:", error);
    }
  };

  const handleDeleteSupplier = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this supplier?")) {
      try {
        await deleteDocument('suppliers', id);
      } catch (error) {
        console.error("Error deleting supplier:", error);
      }
    }
  };

  const handleRecordPayment = async () => {
    if (!selectedSupplier) return;
    if (!paymentData.amount || paymentData.amount <= 0) {
      alert("Please enter a valid payment amount.");
      return;
    }

    try {
      await recordSupplierPayment(
        selectedSupplier.id,
        Number(paymentData.amount),
        paymentData.date || new Date().toISOString().split('T')[0],
        paymentData.mode === 'bank_transfer' ? 'Bank Transfer' : (paymentData.mode === 'upi' ? 'UPI' : (paymentData.mode === 'cheque' ? 'Cheque' : 'Cash')),
        '', // reference_no
        paymentData.notes || ''
      );

      setIsPaymentModalOpen(false);
      setPaymentData({ amount: 0, date: new Date().toISOString().split('T')[0], mode: 'cash' as PaymentMode, notes: '' });
      alert("Payment recorded successfully!");
    } catch (error) {
      console.error("Error recording payment:", error);
      alert("Failed to record payment. Please try again.");
    }
  };

  const { data: payments } = useSupplierPayments(selectedSupplier?.id);

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Suppliers" 
        description="Manage your material suppliers and payments"
        action={
          <Button onClick={() => {
            setEditingSupplier(null);
            setFormData({ name: '', phone: '', email: '', address: '', gstin: '', total_payable: 0 });
            setIsModalOpen(true);
          }}>
            <Plus className="w-4 h-4 mr-2" />
            Add Supplier
          </Button>
        }
      />

      <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search suppliers by name or phone..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/5"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Table
        headers={['Supplier Name', 'Contact Info', 'Total Payable', 'Actions']}
      >
        {(filteredSuppliers || []).map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-medium">
                  {row.name[0]?.toUpperCase()}
                </div>
                <div>
                  <div className="font-medium text-gray-900">{row.name}</div>
                  <div className="text-xs text-gray-500">{row.gstin || 'No GSTIN'}</div>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-3 h-3" /> {row.phone}
                </div>
                {row.email && (
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Mail className="w-3 h-3" /> {row.email}
                  </div>
                )}
              </div>
            </TableCell>
            <TableCell>
              <span className={`font-semibold ${row.total_payable > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {formatCurrency(row.total_payable || 0)}
              </span>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setSelectedSupplier(row);
                    setIsPaymentModalOpen(true);
                  }}
                >
                  <DollarSign className="w-3.5 h-3.5 mr-1" />
                  Pay
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    setSelectedSupplier(row);
                    setIsHistoryModalOpen(true);
                  }}
                >
                  <History className="w-3.5 h-3.5" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    setEditingSupplier(row);
                    setFormData(row);
                    setIsModalOpen(true);
                  }}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => handleDeleteSupplier(row.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </Table>

      {/* Add/Edit Supplier Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}
      >
        <div className="space-y-4">
          <Input
            label="Supplier Name"
            placeholder="Enter supplier name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Phone Number"
              placeholder="e.g. 9876543210"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="e.g. info@supplier.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
          <Input
            label="GSTIN"
            placeholder="Enter GST number"
            value={formData.gstin}
            onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
          />
          <Input
            label="Address"
            placeholder="Full shop address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
          {!editingSupplier && (
            <Input
              label="Opening Balance (Payable)"
              type="number"
              value={formData.total_payable}
              onChange={(e) => setFormData({ ...formData, total_payable: parseFloat(e.target.value) })}
            />
          )}
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveSupplier}>
              {editingSupplier ? 'Update Supplier' : 'Save Supplier'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Record Payment Modal */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title={`Record Payment to ${selectedSupplier?.name}`}
      >
        <div className="space-y-4">
          <div className="bg-gray-50 p-3 rounded-lg flex justify-between items-center mb-4">
            <span className="text-sm text-gray-600">Current Balance:</span>
            <span className="font-bold text-red-600">{formatCurrency(selectedSupplier?.total_payable || 0)}</span>
          </div>
          <Input
            label="Payment Amount"
            type="number"
            value={paymentData.amount}
            onChange={(e) => setPaymentData({ ...paymentData, amount: parseFloat(e.target.value) })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Payment Date"
              type="date"
              value={paymentData.date}
              onChange={(e) => setPaymentData({ ...paymentData, date: e.target.value })}
            />
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">Payment Mode</label>
              <select 
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/5"
                value={paymentData.mode}
                onChange={(e) => setPaymentData({ ...paymentData, mode: e.target.value as PaymentMode })}
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cheque">Cheque</option>
              </select>
            </div>
          </div>
          <Input
            label="Reference No / Notes"
            placeholder="e.g. Trxn ID or Cheque No"
            value={paymentData.notes}
            onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
          />
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setIsPaymentModalOpen(false)}>Cancel</Button>
            <Button onClick={handleRecordPayment} disabled={!paymentData.amount || paymentData.amount <= 0}>
              Record Payment
            </Button>
          </div>
        </div>
      </Modal>

      {/* Payment History Modal */}
      <Modal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        title={`Payment History: ${selectedSupplier?.name}`}
      >
        <div className="space-y-4">
          {payments && payments.length > 0 ? (
            <div className="max-h-[400px] overflow-y-auto pr-2">
              <Table
                headers={['Date', 'Amount', 'Mode', 'Notes']}
              >
                {payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{payment.date}</TableCell>
                    <TableCell>
                      <span className="font-medium text-green-600">{formatCurrency(payment.amount)}</span>
                    </TableCell>
                    <TableCell>
                      <span className="capitalize">{payment.mode.replace('_', ' ')}</span>
                    </TableCell>
                    <TableCell>{payment.notes}</TableCell>
                  </TableRow>
                ))}
              </Table>
            </div>
          ) : (
            <div className="text-center py-10 text-gray-500">
              No payment history found for this supplier.
            </div>
          )}
          <div className="flex justify-end mt-4">
            <Button onClick={() => setIsHistoryModalOpen(false)}>Close</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
