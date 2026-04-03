import React from "react";
import { cn } from "@/src/lib/utils";

export function QuickActionGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4", className)}>
      {children}
    </div>
  );
}
