import React, { useState } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  Receipt, 
  CreditCard, 
  Wallet, 
  BarChart3, 
  Settings as SettingsIcon,
  Menu,
  X,
  Truck,
  Paintbrush
} from "lucide-react";
import { cn } from "../lib/utils";
import { UserMenu } from "./UserMenu";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Designs", href: "/designs", icon: Paintbrush },
  { name: "Inventory", href: "/inventory", icon: Package },
  { name: "Purchases", href: "/purchases", icon: Truck },
  { name: "Suppliers", href: "/suppliers", icon: Truck },
  { name: "Customers", href: "/customers", icon: Users },
  { name: "Billing", href: "/billing", icon: Receipt },
  { name: "Payments", href: "/payments", icon: CreditCard },
  { name: "Expenses", href: "/expenses", icon: Wallet },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: SettingsIcon },
];


export default function Layout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden bg-[#2E4057] text-white p-4 flex items-center justify-between sticky top-0 z-50">
        <h1 className="text-xl font-bold">Embroidery WMS</h1>
        <div className="flex items-center gap-2">
          <UserMenu />
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-[#2E4057] text-white transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="pt-6 pb-2 px-6 hidden md:block">
          <h1 className="text-2xl font-bold tracking-tight text-white/95">Embroidery WMS</h1>
          <p className="text-slate-400 text-[10px] mt-0.5 uppercase tracking-wider font-semibold">Warehouse Management System</p>
        </div>

        <nav className="mt-2 px-4 space-y-0.5 overflow-y-auto max-h-[calc(100vh-140px)]">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setIsSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200",
                  isActive 
                    ? "bg-[#048A81] text-white" 
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                )}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-700 hidden md:block">
          <UserMenu />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-x-hidden">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
}
