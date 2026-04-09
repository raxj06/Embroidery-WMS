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
import { formatCurrency, cn } from "../lib/utils";
import { SummaryGrid } from "../components/ui/SummaryGrid";
import { SummaryCard } from "../components/ui/SummaryCard";
import { QuickActionGrid } from "../components/ui/QuickActionGrid";
import { QuickAction } from "../components/ui/QuickAction";
import { ChartCard } from "../components/ui/ChartCard";
import { PageHeader } from "../components/ui/PageHeader";
import { Card } from "../components/ui";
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
import { useItems } from "../lib/inventory-hooks";
import { useInvoices } from "../lib/billing-hooks";
import { useCustomers } from "../lib/customer-hooks";
import { usePayments } from "../lib/payment-hooks";
import { useExpenses } from "../lib/expense-hooks";

export default function Dashboard() {
  const navigate = useNavigate();
  const { data: items = [], loading: loadingItems } = useItems();
  const { data: invoices = [], loading: loadingInvoices } = useInvoices();
  const { data: customers = [], loading: loadingCustomers } = useCustomers();
  const { data: payments = [], loading: loadingPayments } = usePayments();
  const { data: expenses = [], loading: loadingExpenses } = useExpenses();

  const [stats, setStats] = useState({
    todaySales: 0,
    cashInHand: 0,
    outstanding: 0,
    lowStockCount: 0,
    monthSales: 0,
    monthExpenses: 0,
    netProfit: 0
  });

  const [topCustomers, setTopCustomers] = useState<any[]>([]);

  useEffect(() => {
    if (loadingItems || loadingInvoices || loadingCustomers || loadingPayments || loadingExpenses) return;

    // Calculate low stock count
    const lowStock = items.filter(item => item.current_stock <= (item.min_stock_alert || 0)).length;
    
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    
    // Today's Stats
    let todaySales = 0;
    let todayPayments = 0;
    
    // MTD Stats
    let monthSales = 0;
    let monthExpenses = 0;
    
    // Global Stats
    let totalOutstanding = 0;

    invoices.forEach(invoice => {
      if (invoice.status === 'Cancelled') return;
      
      const amt = invoice.total_amount || 0;
      const paid = invoice.amount_paid || 0;
      
      if (invoice.date === today) {
        todaySales += amt;
      }
      
      if (invoice.date >= firstDayOfMonth) {
        monthSales += amt;
      }
      
      totalOutstanding += (amt - paid);
    });

    payments.forEach(payment => {
      if (payment.date === today) {
        todayPayments += payment.amount || 0;
      }
    });

    expenses.forEach(expense => {
      if (expense.date >= firstDayOfMonth) {
        monthExpenses += expense.amount || 0;
      }
    });

    setStats({ 
      lowStockCount: lowStock,
      todaySales, 
      cashInHand: todayPayments,
      outstanding: totalOutstanding,
      monthSales,
      monthExpenses,
      netProfit: monthSales - monthExpenses
    });

    // Top customers by outstanding balance
    // In a real app, this might come from a ledger or a custom query
    const sortedCustomers = [...customers]
      .map(c => ({
        name: c.name,
        amount: c.total_outstanding || 0
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
      
    setTopCustomers(sortedCustomers);
  }, [items, invoices, customers]);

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
          onClick={() => navigate('/billing')}
        />
        <SummaryCard 
          title="Cash In Hand" 
          value={formatCurrency(stats.cashInHand)} 
          icon={Wallet}
          trend={{ value: "0%", isPositive: true }}
          onClick={() => navigate('/payments')}
        />
        <SummaryCard 
          title="Outstanding" 
          value={formatCurrency(stats.outstanding)} 
          icon={CreditCard}
          className="border-orange-200"
          onClick={() => navigate('/payments')}
        />
        <SummaryCard 
          title="Low Stock Items" 
          value={stats.lowStockCount.toString()} 
          icon={AlertCircle}
          className="border-red-200"
          onClick={() => navigate('/inventory')}
        />
      </SummaryGrid>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="p-6 lg:col-span-1 border-blue-100 bg-blue-50/30">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">This Month Summary</h3>
          <div className="space-y-6">
            <div>
              <p className="text-sm text-slate-600 mb-1">Total Sales</p>
              <p className="text-2xl font-bold text-[#2E4057]">{formatCurrency(stats.monthSales)}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 mb-1">Total Expenses</p>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.monthExpenses)}</p>
            </div>
            <div className="pt-4 border-t border-blue-100">
              <p className="text-sm text-slate-600 mb-1">Net Profit</p>
              <p className={cn(
                "text-3xl font-black",
                stats.netProfit >= 0 ? "text-[#048A81]" : "text-red-700"
              )}>
                {formatCurrency(stats.netProfit)}
              </p>
            </div>
          </div>
        </Card>

        <div className="lg:col-span-2">
          {/* Charts or other widgets can go here */}
        </div>
      </div>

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
