import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const isAvailable = status === "available";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        isAvailable
          ? "bg-status-available-bg text-status-available"
          : "bg-status-checked-out-bg text-status-checked-out",
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          isAvailable ? "bg-status-available" : "bg-status-checked-out"
        )}
      />
      {isAvailable ? "Available" : "Checked Out"}
    </span>
  );
}
