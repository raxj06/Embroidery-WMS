import React from "react";
import { cn } from "../../lib/utils";

export const Card = ({ className, children, onClick, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div 
    className={cn(
      "rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200", 
      onClick && "cursor-pointer hover:shadow-md hover:border-slate-300",
      className
    )}
    onClick={onClick}
    {...props}
  >
    {children}
  </div>
);
