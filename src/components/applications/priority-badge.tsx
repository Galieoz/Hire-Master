import { cn } from "@/lib/utils";
import { PRIORITY_LABELS, PRIORITY_COLORS } from "@/types";
import { Priority } from "@prisma/client";

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", PRIORITY_COLORS[priority])}>
      {PRIORITY_LABELS[priority]}
    </span>
  );
}
