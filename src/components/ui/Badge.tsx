import React from "react";
import { cn } from "../../lib/utils";

export const Badge = ({ className, variant = "default", children, ...props }: { className?: string; variant?: "default" | "success" | "warning" | "danger"; children: React.ReactNode } & React.HTMLAttributes<HTMLSpanElement>) => {
  const variants = {
    default: "bg-slate-100 text-slate-800",
    success: "bg-green-100 text-green-800",
    warning: "bg-orange-100 text-orange-800",
    danger: "bg-red-100 text-red-800",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", variants[variant], className)} {...props}>
      {children}
    </span>
  );
};
