import React from "react";
import { Card } from "./index";
import { cn } from "@/src/lib/utils";

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}

export function ChartCard({ title, children, className, action }: ChartCardProps) {
  return (
    <Card className={cn("p-6", className)}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-[#2E4057]">{title}</h3>
        {action}
      </div>
      <div className="h-[300px] w-full">
        {children}
      </div>
    </Card>
  );
}
