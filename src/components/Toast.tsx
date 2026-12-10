import React from "react";
import { Check } from "lucide-react";

interface ToastProps {
  message: string | null;
}

export const Toast: React.FC<ToastProps> = ({ message }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-7 left-1/2 z-50 -translate-x-1/2"
    >
      <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#111111]/95 px-4 py-2.5 text-xs text-[#F7F7F5] shadow-2xl backdrop-blur-md">
        <Check className="h-3.5 w-3.5 text-[#E46C83]" />
        <span>{message}</span>
      </div>
    </div>
  );
};
