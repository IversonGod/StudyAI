import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number;
  max?: number;
  color?: string;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export function Progress({
  value,
  max = 100,
  color = "#0047BB",
  size = "md",
  showLabel = false,
  className,
}: ProgressProps) {
  const percentage = Math.min((value / max) * 100, 100);

  return (
    <div className={cn("w-full", className)}>
      {showLabel && (
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs text-[#64748B]">Progress</span>
          <span className="text-xs font-medium text-[#E2E8F0]">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
      <div
        className={cn("w-full rounded-full bg-[#1E293B] overflow-hidden", {
          "h-1.5": size === "sm",
          "h-2.5": size === "md",
          "h-3.5": size === "lg",
        })}
      >
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${percentage}%`,
            background: `linear-gradient(90deg, ${color}, ${color}cc)`,
          }}
        />
      </div>
    </div>
  );
}
