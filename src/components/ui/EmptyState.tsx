import { cn } from "@/lib/utils";
import { FileX } from "lucide-react";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 px-4 text-center",
        className
      )}
    >
      <div className="w-16 h-16 rounded-2xl bg-[#1E293B] border border-[#475569]/30 flex items-center justify-center mb-4">
        {icon || <FileX className="w-8 h-8 text-[#64748B]" />}
      </div>
      <h3 className="text-lg font-semibold text-[#E2E8F0] mb-1">{title}</h3>
      <p className="text-sm text-[#64748B] max-w-sm mb-6">{description}</p>
      {action}
    </div>
  );
}
