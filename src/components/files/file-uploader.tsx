"use client";

import { useState, useRef } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

interface FileUploaderProps {
  applicationId?: string;
  activityLogId?: string;
  onSuccess?: () => void;
}

export function FileUploader({ applicationId, activityLogId, onSuccess }: FileUploaderProps) {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadFile = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (applicationId) formData.append("applicationId", applicationId);
      if (activityLogId) formData.append("activityLogId", activityLogId);

      const res = await fetch("/api/files/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!data.success) {
        toast({ title: "上传失败", description: data.error, variant: "destructive" });
        return;
      }

      toast({ title: "成功", description: "文件已上传" });
      onSuccess?.();
    } catch {
      toast({ title: "错误", description: "上传失败，请稍后再试", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) uploadFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
    e.target.value = "";
  };

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors cursor-pointer",
        dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
        uploading && "opacity-50 cursor-not-allowed"
      )}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => !uploading && fileInputRef.current?.click()}
    >
      <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
      <p className="text-sm font-medium mb-1">
        {uploading ? "上传中..." : "拖拽文件到此处，或点击选择"}
      </p>
      <p className="text-xs text-muted-foreground mb-4">
        支持 PDF、DOC、DOCX、JPG、PNG、WebP，最大 10MB
      </p>
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
        onChange={handleFileChange}
        disabled={uploading}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={uploading}
        onClick={(e) => {
          e.stopPropagation();
          fileInputRef.current?.click();
        }}
      >
        选择文件
      </Button>
    </div>
  );
}
