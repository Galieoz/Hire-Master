"use client";

import { FileText, Download, Trash2, Image, File } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { formatDateTime } from "@/lib/utils";

interface FileListProps {
  files: any[];
  onDelete?: () => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileIcon(fileType: string) {
  if (fileType.startsWith("image/")) return Image;
  if (fileType === "application/pdf") return FileText;
  return File;
}

export function FileList({ files, onDelete }: FileListProps) {
  const { toast } = useToast();

  if (files.length === 0) {
    return (
      <div className="text-center py-8 text-sm text-muted-foreground">
        暂无文件，请上传简历或其他附件
      </div>
    );
  }

  const handleDownload = async (fileId: string) => {
    try {
      const res = await fetch(`/api/files/${fileId}`);
      const data = await res.json();
      if (data.success) {
        window.open(data.data.url, "_blank");
      } else {
        toast({ title: "错误", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "错误", description: "获取下载链接失败", variant: "destructive" });
    }
  };

  const handleDelete = async (fileId: string, fileName: string) => {
    if (!confirm(`确定要删除文件 "${fileName}" 吗？`)) return;
    try {
      const res = await fetch(`/api/files/${fileId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast({ title: "成功", description: "文件已删除" });
        onDelete?.();
      } else {
        toast({ title: "错误", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "错误", description: "删除失败", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-2">
      {files.map((file) => {
        const Icon = getFileIcon(file.fileType);
        return (
          <div
            key={file.id}
            className="flex items-center justify-between rounded-lg border bg-card p-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon className="h-5 w-5 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{file.fileName}</p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(file.fileSize)} · {formatDateTime(file.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex gap-1 shrink-0 ml-2">
              <Button
                variant="ghost"
                size="icon"
                title="下载"
                onClick={() => handleDownload(file.id)}
              >
                <Download className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="删除"
                onClick={() => handleDelete(file.id, file.fileName)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
