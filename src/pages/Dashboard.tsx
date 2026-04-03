import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  TrendingUp, 
  Wallet, 
  AlertCircle, 
  Plus, 
  CreditCard, 
  Receipt, 
  Package
} from "lucide-react";
import { SummaryGrid } from "../components/ui/SummaryGrid";
import { SummaryCard } from "../components/ui/SummaryCard";
import { QuickActionGrid } from "../components/ui/QuickActionGrid";
import { QuickAction } from "../components/ui/QuickAction";
import { ChartCard } from "../components/ui/ChartCard";
import { PageHeader } from "../components/ui/PageHeader";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from "recharts";
import { formatCurrency } from "../lib/utils";
import { db, collection, onSnapshot, query, limit, handleFirestoreError, OperationType } from "../firebase";

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    todaySales: 0,
    cashInHand: 0,
    outstanding: 0,
    lowStockCount: 0
  });

  const [recentSales, setRecentSales] = useState<any[]>([]);
  const [topCustomers, setTopCustomers] = useState<any[]>([]);

  useEffect(() => {
    // Fetch Items for low stock count
    const unsubItems = onSnapshot(collection(db, 'items'), (snap) => {
      const lowStock = snap.docs.filter(doc => {
        const data = doc.data();
        return data.currentStock <= (data.minStockAlert || 0);
      }).length;
      setStats(prev => ({ ...prev, lowStockCount: lowStock }));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'items'));

    // Fetch Invoices for sales and outstanding
    const unsubInvoices = onSnapshot(collection(db, 'invoices'), (snap) => {
      let totalSales = 0;
      let totalOutstanding = 0;
      const today = new Date().toISOString().split('T')[0];
      
      snap.docs.forEach(doc => {
        const data = doc.data();
        if (data.date === today) {
          totalSales += data.totalAmount || 0;
        }
        totalOutstanding += (data.totalAmount || 0) - (data.amountPaid || 0);
      });

      setStats(prev => ({ ...prev, todaySales: totalSales, outstanding: totalOutstanding }));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'invoices'));

    // Fetch Customers for top outstanding
    const unsubCustomers = onSnapshot(query(collection(db, 'customers'), limit(5)), (snap) => {
      const customers = snap.docs.map(doc => ({
        name: doc.data().name,
        amount: doc.data().totalOutstanding || 0
      })).sort((a, b) => b.amount - a.amount);
      setTopCustomers(customers);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'customers'));

    return () => {
      unsubItems();
      unsubInvoices();
      unsubCustomers();
    };
  }, []);

  return (
    <div className="space-y-8">
      <PageHeader 
        title="Dashboard" 
        description="Welcome back! Here's what's happening with your business today."
      />

      <SummaryGrid>
        <SummaryCard 
          title="Today's Sales" 
          value={formatCurrency(stats.todaySales)} 
          icon={TrendingUp}
          trend={{ value: "+0%", isPositive: true }}
        />
        <SummaryCard 
          title="Cash In Hand" 
          value={formatCurrency(stats.cashInHand)} 
          icon={Wallet}
          trend={{ value: "0%", isPositive: true }}
        />
        <SummaryCard 
          title="Outstanding" 
          value={formatCurrency(stats.outstanding)} 
          icon={CreditCard}
          className="border-orange-200"
        />
        <SummaryCard 
          title="Low Stock Items" 
          value={stats.lowStockCount.toString()} 
          icon={AlertCircle}
          className="border-red-200"
        />
      </SummaryGrid>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-[#2E4057]">Quick Actions</h2>
        <QuickActionGrid>
          <QuickAction 
            label="New Invoice" 
            icon={Plus} 
            onClick={() => navigate('/billing')} 
            color="bg-[#048A81]"
          />
          <QuickAction 
            label="Record Payment" 
            icon={CreditCard} 
            onClick={() => navigate('/payments')} 
            color="bg-blue-600"
          />
          <QuickAction 
            label="Add Expense" 
            icon={Wallet} 
            onClick={() => navigate('/expenses')} 
            color="bg-orange-600"
          />
          <QuickAction 
            label="Stock Entry" 
            icon={Package} 
            onClick={() => navigate('/inventory')} 
            color="bg-purple-600"
          />
          <QuickAction 
            label="Add Customer" 
            icon={Plus} 
            onClick={() => navigate('/customers')} 
            color="bg-slate-700"
          />
          <QuickAction 
            label="View Reports" 
            icon={Receipt} 
            onClick={() => navigate('/reports')} 
            color="bg-teal-600"
          />
        </QuickActionGrid>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Weekly Sales vs Expenses">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[
              { name: "Mon", sales: 0, expenses: 0 },
              { name: "Tue", sales: 0, expenses: 0 },
              { name: "Wed", sales: 0, expenses: 0 },
              { name: "Thu", sales: 0, expenses: 0 },
              { name: "Fri", sales: 0, expenses: 0 },
              { name: "Sat", sales: 0, expenses: 0 },
              { name: "Sun", sales: 0, expenses: 0 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₹${value}`} />
              <Tooltip 
                formatter={(value: number) => [formatCurrency(value), ""]}
                contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
              />
              <Bar dataKey="sales" fill="#048A81" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" fill="#2E4057" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Outstanding by Customer">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topCustomers.length > 0 ? topCustomers : [
              { name: "No Data", amount: 0 }
            ]} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={150} />
              <Tooltip 
                formatter={(value: number) => [formatCurrency(value), "Outstanding"]}
                contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
              />
              <Bar dataKey="amount" fill="#2E4057" radius={[0, 4, 4, 0]} barSize={20}>
                {topCustomers.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={index < 3 ? "#ef4444" : "#048A81"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
