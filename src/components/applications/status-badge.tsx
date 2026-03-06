import { cn } from "@/lib/utils";
import { STATUS_LABELS, STATUS_COLORS } from "@/types";
import { AppStatus } from "@prisma/client";

export function StatusBadge({ status }: { status: AppStatus }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", STATUS_COLORS[status])}>
      {STATUS_LABELS[status]}
    </span>
  );
}
