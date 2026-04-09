import React from "react";
import { Search } from "lucide-react";
import { Input } from "./Input";
import { cn } from "../../lib/utils";

interface SearchInputProps {
  [key: string]: any;
  className?: string;
}

export function SearchInput({ className, ...props }: any) {
  return (
    <div className={cn("relative w-full", className)}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
      <Input 
        className="pl-10" 
        {...props} 
      />
    </div>
  );
}
