"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { CHANNELS } from "@/types";

interface ApplicationFormProps {
  initialData?: any;
  mode: "create" | "edit";
}

export function ApplicationForm({ initialData, mode }: ApplicationFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    companyName: initialData?.companyName || "",
    jobTitle: initialData?.jobTitle || "",
    city: initialData?.city || "",
    channel: initialData?.channel || "",
    jobLink: initialData?.jobLink || "",
    priority: initialData?.priority || "MEDIUM",
    status: initialData?.status || "DRAFT",
    appliedDate: initialData?.appliedDate ? new Date(initialData.appliedDate).toISOString().split("T")[0] : "",
    notes: initialData?.notes || "",
    nextAction: initialData?.nextAction || "",
    nextActionDueAt: initialData?.nextActionDueAt ? new Date(initialData.nextActionDueAt).toISOString().split("T")[0] : "",
  });

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = mode === "create" ? "/api/applications" : `/api/applications/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!data.success) {
        toast({ title: "错误", description: data.error, variant: "destructive" });
        return;
      }

      toast({ title: "成功", description: mode === "create" ? "投递记录已创建" : "投递记录已更新" });

      if (mode === "create") {
        router.push(`/applications/${data.data.id}`);
      } else {
        router.refresh();
      }
    } catch {
      toast({ title: "错误", description: "操作失败，请稍后再试", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="companyName">公司名称 *</Label>
          <Input id="companyName" value={form.companyName} onChange={(e) => handleChange("companyName", e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="jobTitle">岗位名称 *</Label>
          <Input id="jobTitle" value={form.jobTitle} onChange={(e) => handleChange("jobTitle", e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="city">城市</Label>
          <Input id="city" value={form.city} onChange={(e) => handleChange("city", e.target.value)} placeholder="如：北京" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="channel">投递渠道</Label>
          <Select value={form.channel} onValueChange={(v) => handleChange("channel", v)}>
            <SelectTrigger><SelectValue placeholder="选择渠道" /></SelectTrigger>
            <SelectContent>
              {CHANNELS.map((ch) => (
                <SelectItem key={ch} value={ch}>{ch}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="priority">优先级</Label>
          <Select value={form.priority} onValueChange={(v) => handleChange("priority", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="LOW">低</SelectItem>
              <SelectItem value="MEDIUM">中</SelectItem>
              <SelectItem value="HIGH">高</SelectItem>
              <SelectItem value="URGENT">紧急</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">状态</Label>
          <Select value={form.status} onValueChange={(v) => handleChange("status", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="DRAFT">草稿</SelectItem>
              <SelectItem value="APPLIED">已投递</SelectItem>
              <SelectItem value="OA">笔试</SelectItem>
              <SelectItem value="HR">HR面</SelectItem>
              <SelectItem value="TECH">技术面</SelectItem>
              <SelectItem value="ONSITE">现场面</SelectItem>
              <SelectItem value="OFFER">已录用</SelectItem>
              <SelectItem value="REJECTED">已拒绝</SelectItem>
              <SelectItem value="WITHDRAWN">已撤回</SelectItem>
              <SelectItem value="ARCHIVED">已归档</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="appliedDate">投递日期</Label>
          <Input id="appliedDate" type="date" value={form.appliedDate} onChange={(e) => handleChange("appliedDate", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="jobLink">职位链接</Label>
          <Input id="jobLink" type="url" value={form.jobLink} onChange={(e) => handleChange("jobLink", e.target.value)} placeholder="https://..." />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="nextAction">下一步行动</Label>
        <Input id="nextAction" value={form.nextAction} onChange={(e) => handleChange("nextAction", e.target.value)} placeholder="如：准备技术面试" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="nextActionDueAt">行动截止日期</Label>
        <Input id="nextActionDueAt" type="date" value={form.nextActionDueAt} onChange={(e) => handleChange("nextActionDueAt", e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">备注</Label>
        <Textarea id="notes" value={form.notes} onChange={(e) => handleChange("notes", e.target.value)} rows={4} placeholder="其他备注信息..." />
      </div>
      <div className="flex gap-3">
        <Button type="submit" disabled={loading}>
          {loading ? "保存中..." : mode === "create" ? "创建投递" : "保存修改"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          取消
        </Button>
      </div>
    </form>
  );
}
