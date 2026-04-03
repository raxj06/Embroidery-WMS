import React from "react";
import { Input } from "./index";
import { Label } from "./Label";

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
}

export function DateRangePicker({ startDate, endDate, onStartDateChange, onEndDateChange }: DateRangePickerProps) {
  return (
    <div className="flex flex-col sm:flex-row items-end gap-4">
      <div className="space-y-2 flex-1">
        <Label>From Date</Label>
        <Input 
          type="date" 
          value={startDate} 
          onChange={(e) => onStartDateChange(e.target.value)} 
        />
      </div>
      <div className="space-y-2 flex-1">
        <Label>To Date</Label>
        <Input 
          type="date" 
          value={endDate} 
          onChange={(e) => onEndDateChange(e.target.value)} 
        />
      </div>
    </div>
  );
}
