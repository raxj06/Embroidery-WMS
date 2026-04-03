import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface QuickActionProps {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  className?: string;
  color?: string;
}

export function QuickAction({ label, icon: Icon, onClick, className, color = "bg-[#048A81]" }: QuickActionProps) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-3 p-4 rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md hover:border-[#048A81]/30 group",
        className
      )}
    >
      <div className={cn("p-4 rounded-full text-white transition-transform group-hover:scale-110", color)}>
        <Icon size={24} />
      </div>
      <span className="text-sm font-semibold text-slate-700">{label}</span>
    </button>
  );
}
