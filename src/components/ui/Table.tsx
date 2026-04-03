import React from "react";
import { cn } from "../../lib/utils";

interface TableProps {
  headers: string[];
  children: React.ReactNode;
  className?: string;
}

export function Table({ headers, children, className }: TableProps) {
  return (
    <div className={cn("overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm", className)}>
      <table className="w-full text-left border-collapse">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            {headers.map((header, index) => (
              <th 
                key={index} 
                className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {children}
        </tbody>
      </table>
    </div>
  );
}

export function TableRow({ children, onClick, className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr 
      onClick={onClick}
      className={cn(
        "transition-colors hover:bg-slate-50",
        onClick && "cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
}

export function TableCell({ children, className, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn("px-4 py-4 text-sm text-slate-700 whitespace-nowrap", className)} {...props}>
      {children}
    </td>
  );
}
