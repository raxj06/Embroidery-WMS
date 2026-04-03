import React from "react";
import { Card } from "./index";
import { cn } from "../../lib/utils";
import { LucideIcon } from "lucide-react";

interface SummaryCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  className?: string;
  onClick?: () => void;
}

export function SummaryCard({ title, value, icon: Icon, trend, className, onClick }: SummaryCardProps) {
  return (
    <Card 
      className={cn(
        "p-6 flex flex-col gap-4 transition-all", 
        onClick && "cursor-pointer hover:shadow-md hover:border-[#048A81]/30",
        className
      )}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="p-3 rounded-xl bg-slate-50 text-[#2E4057]">
          <Icon size={24} />
        </div>
        {trend && (
          <span className={cn(
            "text-xs font-semibold px-2 py-1 rounded-full",
            trend.isPositive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
          )}>
            {trend.value}
          </span>
        )}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="text-2xl font-bold text-[#2E4057] mt-1">{value}</h3>
      </div>
    </Card>
  );
}
