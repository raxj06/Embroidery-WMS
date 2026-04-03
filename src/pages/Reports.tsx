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

const reports = [
  { id: "pl", name: "P&L Statement", description: "Revenue − COGS − Expenses = Net Profit", icon: TrendingUp },
  { id: "cashflow", name: "Cash Flow Statement", description: "Cash in vs Cash out summary", icon: Wallet },
  { id: "sales", name: "Sales Summary", description: "Total sales, GST collected, invoice count", icon: BarChart3 },
  { id: "register", name: "Sales Register", description: "Itemised invoice list for accountant", icon: TableIcon },
  { id: "outstanding", name: "Outstanding Payments", description: "Unpaid invoices with ageing", icon: CreditCard },
  { id: "inventory", name: "Inventory Stock Report", description: "Current stock levels and valuation", icon: Package },
  { id: "gst", name: "GST Report", description: "Tax collected grouped by rate", icon: FileText },
  { id: "expenses", name: "Expense Summary", description: "Category-wise expense totals", icon: Wallet },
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

      <Card className="p-6">
        <SectionHeader title="Select Date Range" />
        <div className="flex flex-col md:flex-row items-end gap-6">
          <DateRangePicker 
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
          <div className="flex gap-2 w-full md:w-auto">
            <Button variant="outline" className="flex-1 md:flex-none">
              Last 7 Days
            </Button>
            <Button variant="outline" className="flex-1 md:flex-none">
              This Month
            </Button>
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
