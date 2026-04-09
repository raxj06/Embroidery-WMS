import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { Button } from "./Button";
import { Input } from "./Input";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}

export default function Modal({ isOpen, onClose, title, children, footer, size = "md" }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizes = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="fixed inset-0 bg-black/50 transition-opacity" 
        onClick={onClose}
      />
      <div className={cn(
        "relative w-full bg-white rounded-xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]",
        sizes[size]
      )}>
        <header className="flex items-center justify-between p-4 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-100 transition-colors"
          >
            <X size={20} />
          </button>
        </header>
        
        <div className="flex-1 overflow-y-auto p-4">
          {children}
        </div>

        {footer && (
          <footer className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}
