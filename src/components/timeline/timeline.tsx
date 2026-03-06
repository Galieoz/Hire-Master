"use client";

import { cn, formatDateTime } from "@/lib/utils";
import { StatusBadge } from "@/components/applications/status-badge";
import { LOG_TYPE_LABELS } from "@/types";
import {
  ArrowRightLeft,
  MessageSquare,
  FileText,
  StickyNote,
  Video,
  BookOpen,
} from "lucide-react";

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  STATUS_CHANGE: ArrowRightLeft,
  INTERVIEW: Video,
  COMMUNICATION: MessageSquare,
  REVIEW: BookOpen,
  NOTE: StickyNote,
  FILE_UPLOAD: FileText,
};

const typeColors: Record<string, string> = {
  STATUS_CHANGE: "bg-blue-500",
  INTERVIEW: "bg-purple-500",
  COMMUNICATION: "bg-orange-500",
  REVIEW: "bg-green-500",
  NOTE: "bg-gray-500",
  FILE_UPLOAD: "bg-cyan-500",
};

interface TimelineProps {
  logs: any[];
}

export function Timeline({ logs }: TimelineProps) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        暂无事件记录
      </div>
    );
  }

  return (
    <div className="relative space-y-0">
      <div className="absolute left-5 top-0 bottom-0 w-px bg-border" />
      {logs.map((log) => {
        const Icon = typeIcons[log.type] || StickyNote;
        const colorClass = typeColors[log.type] || "bg-gray-500";
        return (
          <div key={log.id} className="relative flex gap-4 pb-6">
            <div
              className={cn(
                "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white",
                colorClass
              )}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 rounded-lg border bg-card p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium">{log.title}</span>
                  <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                    {LOG_TYPE_LABELS[log.type as keyof typeof LOG_TYPE_LABELS]}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                  {formatDateTime(log.createdAt)}
                </span>
              </div>
              {log.oldStatus && log.newStatus && (
                <div className="mt-2 flex items-center gap-2">
                  <StatusBadge status={log.oldStatus} />
                  <span className="text-muted-foreground text-sm">→</span>
                  <StatusBadge status={log.newStatus} />
                </div>
              )}
              {log.content && (
                <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                  {log.content}
                </p>
              )}
              {log.metadata && typeof log.metadata === "object" && Object.keys(log.metadata).length > 0 && (
                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  {Object.entries(log.metadata as Record<string, any>).map(([key, value]) => (
                    <div key={key} className="flex gap-2">
                      <span className="text-muted-foreground shrink-0">{key}:</span>
                      <span>{String(value)}</span>
                    </div>
                  ))}
                </div>
              )}
              {log.fileAssets?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {log.fileAssets.map((file: any) => (
                    <span
                      key={file.id}
                      className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 text-xs"
                    >
                      <FileText className="h-3 w-3" />
                      {file.fileName}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
