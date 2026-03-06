"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";

interface LogFormProps {
  applicationId: string;
  currentStatus: string;
  onSuccess: () => void;
}

export function LogForm({ applicationId, currentStatus, onSuccess }: LogFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState("NOTE");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [interviewTime, setInterviewTime] = useState("");
  const [interviewType, setInterviewType] = useState("");
  const [interviewRound, setInterviewRound] = useState("");
  const [interviewLink, setInterviewLink] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const body: Record<string, any> = {
        type,
        title,
        content: content || undefined,
      };

      if (type === "STATUS_CHANGE" && newStatus) {
        body.newStatus = newStatus;
      }

      if (type === "INTERVIEW") {
        const meta: Record<string, string> = {};
        if (interviewTime) meta["面试时间"] = interviewTime;
        if (interviewType) meta["面试形式"] = interviewType;
        if (interviewRound) meta["面试轮次"] = interviewRound;
        if (interviewLink) meta["链接/地点"] = interviewLink;
        if (Object.keys(meta).length > 0) body.metadata = meta;
      }

      const res = await fetch(`/api/applications/${applicationId}/logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!data.success) {
        toast({ title: "错误", description: data.error, variant: "destructive" });
        return;
      }

      toast({ title: "成功", description: "事件已添加" });
      onSuccess();
    } catch {
      toast({ title: "错误", description: "添加失败，请稍后再试", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>事件类型</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="NOTE">笔记</SelectItem>
            <SelectItem value="STATUS_CHANGE">状态变更</SelectItem>
            <SelectItem value="INTERVIEW">面试</SelectItem>
            <SelectItem value="COMMUNICATION">沟通记录</SelectItem>
            <SelectItem value="REVIEW">复盘</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">标题 *</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          placeholder="事件标题"
        />
      </div>

      {type === "STATUS_CHANGE" && (
        <div className="space-y-2">
          <Label>新状态</Label>
          <Select value={newStatus} onValueChange={setNewStatus}>
            <SelectTrigger>
              <SelectValue placeholder="选择新状态" />
            </SelectTrigger>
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
          <p className="text-xs text-muted-foreground">当前状态: {currentStatus}</p>
        </div>
      )}

      {type === "INTERVIEW" && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>面试时间</Label>
            <Input
              type="datetime-local"
              value={interviewTime}
              onChange={(e) => setInterviewTime(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>面试形式</Label>
            <Select value={interviewType} onValueChange={setInterviewType}>
              <SelectTrigger>
                <SelectValue placeholder="选择形式" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="电话">电话</SelectItem>
                <SelectItem value="视频">视频</SelectItem>
                <SelectItem value="现场">现场</SelectItem>
                <SelectItem value="笔试">笔试</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>面试轮次</Label>
            <Input
              value={interviewRound}
              onChange={(e) => setInterviewRound(e.target.value)}
              placeholder="如：一面、二面"
            />
          </div>
          <div className="space-y-2">
            <Label>链接 / 地点</Label>
            <Input
              value={interviewLink}
              onChange={(e) => setInterviewLink(e.target.value)}
              placeholder="会议链接或地点"
            />
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="content">详细内容</Label>
        <Textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          placeholder={
            type === "REVIEW"
              ? "题型、表现、改进点..."
              : type === "COMMUNICATION"
              ? "沟通摘要..."
              : "补充说明..."
          }
        />
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "添加中..." : "添加事件"}
      </Button>
    </form>
  );
}
