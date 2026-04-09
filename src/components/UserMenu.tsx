import React, { useState } from "react";
import { LogOut, ChevronDown } from "lucide-react";
import { cn } from "../lib/utils";
import { logout } from "../lib/auth";

import { useAuth } from "../lib/auth";

export function UserMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const handleLogout = async () => {
    await logout();
    window.location.reload();
  };

  if (!user) return null;

  const userInitial = user.email?.charAt(0).toUpperCase() || "U";
  const userDisplay = user.user_metadata?.full_name || user.email;
  const userPhoto = user.user_metadata?.avatar_url;

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 transition-colors"
      >
        {userPhoto ? (
          <img src={userPhoto} alt={userDisplay || ""} className="w-8 h-8 rounded-full border border-slate-200" />
        ) : (
          <div className="w-8 h-8 rounded-full bg-[#048A81] flex items-center justify-center text-white font-bold text-xs">
            {userInitial}
          </div>
        )}
        <div className="hidden md:block text-left">
          <p className="text-xs font-medium text-slate-500">Logged in as</p>
          <p className="text-sm font-semibold text-slate-900 truncate max-w-[150px]">{userDisplay}</p>
        </div>
        <ChevronDown size={16} className={cn("text-slate-400 transition-transform", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-1 z-20 animate-in fade-in zoom-in-95">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
