import { cn } from "@/lib/utils";
import { HTMLAttributes, forwardRef } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "glass" | "solid" | "gradient" | "bordered";
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "glass", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-2xl transition-all duration-300",
          {
            "bg-[#1E293B]/80 backdrop-blur-xl border border-[#475569]/30 shadow-xl":
              variant === "glass",
            "bg-[#1E293B] border border-[#475569]/50": variant === "solid",
            "bg-gradient-to-br from-[#0047BB]/20 to-[#64748B]/20 border border-[#475569]/30":
              variant === "gradient",
            "bg-transparent border border-[#475569]": variant === "bordered",
          },
          className
        )}
        {...props}
      />
    );
  }
);
Card.displayName = "Card";
