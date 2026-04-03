import React from "react";
import { cn } from "@/src/lib/utils";

interface SectionHeaderProps {
  title: string;
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeader({ title, action, className }: SectionHeaderProps) {
  return (
    <div className={cn("flex items-center justify-between mb-4", className)}>
      <h2 className="text-xl font-bold text-[#2E4057]">{title}</h2>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  );
}
