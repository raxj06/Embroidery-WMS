import React from "react";
import { Label } from "./Label";
import { cn } from "@/src/lib/utils";

interface FormGroupProps {
  label: string;
  children: React.ReactNode;
  error?: string;
  className?: string;
}

export function FormGroup({ label, children, error, className }: FormGroupProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
    </div>
  );
}
