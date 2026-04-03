import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface LoadingStateProps {
  message?: string;
  className?: string;
}

export function LoadingState({ message = "Loading data...", className }: LoadingStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center p-12 text-center", className)}>
      <Loader2 className="animate-spin text-[#048A81] mb-4" size={48} />
      <p className="text-sm font-medium text-slate-500">{message}</p>
    </div>
  );
}
