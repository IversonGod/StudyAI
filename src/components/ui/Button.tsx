import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "inverted" | "outlined" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95",
          {
            "bg-[#0047BB] text-white hover:bg-[#003A99] focus:ring-[#0047BB] shadow-lg shadow-[#0047BB]/25":
              variant === "primary",
            "bg-[#64748B] text-white hover:bg-[#475569] focus:ring-[#64748B]":
              variant === "secondary",
            "bg-[#0F172A] text-[#E2E8F0] border border-[#475569] hover:bg-[#1E293B] focus:ring-[#64748B]":
              variant === "inverted",
            "bg-transparent text-[#0047BB] border border-[#0047BB] hover:bg-[#0047BB] hover:text-white focus:ring-[#0047BB]":
              variant === "outlined",
            "text-[#64748B] hover:text-[#E2E8F0] hover:bg-[#1E293B] focus:ring-[#64748B]":
              variant === "ghost",
            "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500":
              variant === "danger",
          },
          {
            "h-8 px-3 text-xs": size === "sm",
            "h-10 px-5 text-sm": size === "md",
            "h-12 px-8 text-base": size === "lg",
          },
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
