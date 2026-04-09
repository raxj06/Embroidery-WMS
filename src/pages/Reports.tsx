import React, { useState } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { Button, Card } from "../components/ui";
import { 
  Download, 
  FileText, 
  Table as TableIcon, 
  TrendingUp, 
  CreditCard, 
  Package, 
  Wallet, 
  BarChart3,
  Calendar
} from "lucide-react";
import { DateRangePicker } from "../components/ui/DateRangePicker";
import { SectionHeader } from "../components/ui/SectionHeader";
import { FormGroup } from "../components/ui/FormGroup";
import { Select } from "../components/ui/Select";

const reports = [
  { id: "sales_summary", name: "Sales Summary", description: "MTD/YTD sales, GST collected, invoice count", icon: BarChart3 },
  { id: "customer_ledger", name: "Customer Ledger", description: "Detailed transaction history per customer", icon: FileText },
  { id: "stock_status", name: "Stock Status", description: "Current inventory levels and reorder points", icon: Package },
  { id: "low_stock", name: "Low Stock Alert", description: "Items below minimum required levels", icon: Package },
  { id: "expense_analysis", name: "Expense Analysis", description: "Category-wise spend on electricity, labor, materials", icon: Wallet },
  { id: "outstanding", name: "Outstanding Payments", description: "Ageing report of unpaid invoices", icon: CreditCard },
  { id: "gst_report", name: "GST Report (R1/R2)", description: "Tax input & output summary for filing", icon: FileText },
  { id: "profit_loss", name: "Monthly Net Profit", description: "Sales minus (Expenses + COGS)", icon: TrendingUp },
  { id: "purchase_history", name: "Purchase History", description: "Raw material procurement log", icon: TableIcon },
  { id: "production_efficiency", name: "Production Efficiency", description: "Output vs Target analysis", icon: BarChart3 },
  { id: "dead_stock", name: "Dead Stock", description: "Items with no movement in 90+ days", icon: Package },
  { id: "top_customers", name: "Top Customers", description: "Ranking by sales volume and payment consistency", icon: TrendingUp },
  { id: "cash_flow", name: "Daily Cash Flow", description: "Daily opening, inwards, outwards, and closing cash", icon: Wallet },
];

export default function Reports() {
  const [startDate, setStartDate] = useState("2026-03-01");
  const [endDate, setEndDate] = useState("2026-03-31");

  return (
    <div className="space-y-8">
      <PageHeader 
        title="Reports & Downloads" 
        description="Generate and download comprehensive business reports in PDF or CSV."
      />

      <Card className="p-6 border-[#2E4057]/10 bg-slate-50/50">
        <div className="flex flex-col lg:flex-row items-end justify-between gap-6">
          <div className="flex-1 w-full">
            <SectionHeader title="Report Configuration" className="mb-4" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
              <DateRangePicker 
                startDate={startDate}
                endDate={endDate}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
              />
              <div className="flex gap-2 h-10">
                <Button variant="outline" className="flex-1 text-xs" onClick={() => {
                  const today = new Date();
                  const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
                  setStartDate(lastWeek.toISOString().split('T')[0]);
                  setEndDate(today.toISOString().split('T')[0]);
                }}>
                  Last 7 Days
                </Button>
                <Button variant="outline" className="flex-1 text-xs" onClick={() => {
                  const today = new Date();
                  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
                  setStartDate(firstDay.toISOString().split('T')[0]);
                  setEndDate(today.toISOString().split('T')[0]);
                }}>
                  This Month
                </Button>
              </div>
            </div>
          </div>
          <div className="w-full lg:w-72">
            <FormGroup label="Category" className="mb-0">
              <Select options={[
                { label: "All Categories", value: "All" },
                { label: "Financial", value: "Financial" },
                { label: "Inventory", value: "Inventory" },
                { label: "Taxation", value: "Taxation" }
              ]} />
            </FormGroup>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => (
          <Card key={report.id} className="p-6 hover:shadow-md transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 rounded-xl bg-slate-50 text-[#2E4057] group-hover:bg-[#048A81] group-hover:text-white transition-colors">
                <report.icon size={24} />
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" className="h-8 px-2 text-xs" title="Download PDF">
                  PDF
                </Button>
                <Button variant="ghost" size="sm" className="h-8 px-2 text-xs" title="Download CSV">
                  CSV
                </Button>
              </div>
            </div>
            <h3 className="text-lg font-bold text-[#2E4057]">{report.name}</h3>
            <p className="text-sm text-slate-500 mt-1">{report.description}</p>
            <div className="mt-6 pt-6 border-t border-slate-100 flex justify-between items-center">
              <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                <Calendar size={12} /> {startDate} to {endDate}
              </span>
              <Button variant="ghost" size="sm" className="text-[#048A81] p-0 h-auto hover:bg-transparent hover:underline">
                Preview Report
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
