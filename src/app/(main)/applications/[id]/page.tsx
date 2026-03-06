"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/applications/status-badge";
import { PriorityBadge } from "@/components/applications/priority-badge";
import { ApplicationForm } from "@/components/applications/application-form";
import { Timeline } from "@/components/timeline/timeline";
import { LogForm } from "@/components/timeline/log-form";
import { OfferCard } from "@/components/applications/offer-card";
import { FileList } from "@/components/files/file-list";
import { FileUploader } from "@/components/files/file-uploader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";

export default function ApplicationDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [application, setApplication] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showLogForm, setShowLogForm] = useState(false);

  const fetchApplication = async () => {
    try {
      const res = await fetch(`/api/applications/${params.id}`);
      const data = await res.json();
      if (data.success) {
        setApplication(data.data);
      } else {
        toast({ title: "错误", description: data.error, variant: "destructive" });
        router.push("/applications");
      }
    } catch {
      toast({ title: "错误", description: "加载失败", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplication();
  }, [params.id]);

  const handleDelete = async () => {
    if (!confirm("确定要删除这条投递记录吗？")) return;
    try {
      const res = await fetch(`/api/applications/${params.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast({ title: "成功", description: "投递记录已删除" });
        router.push("/applications");
      }
    } catch {
      toast({ title: "错误", description: "删除失败", variant: "destructive" });
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-12"><p className="text-muted-foreground">加载中...</p></div>;
  }

  if (!application) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push("/applications")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{application.companyName}</h1>
            <StatusBadge status={application.status} />
            <PriorityBadge priority={application.priority} />
          </div>
          <p className="text-muted-foreground">{application.jobTitle}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setEditing(!editing)}>
            <Pencil className="mr-2 h-4 w-4" />{editing ? "取消编辑" : "编辑"}
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="mr-2 h-4 w-4" />删除
          </Button>
        </div>
      </div>

      {editing ? (
        <Card>
          <CardHeader><CardTitle>编辑投递信息</CardTitle></CardHeader>
          <CardContent>
            <ApplicationForm initialData={application} mode="edit" />
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">概览</TabsTrigger>
            <TabsTrigger value="timeline">时间线 ({application._count?.activityLogs || 0})</TabsTrigger>
            <TabsTrigger value="files">文件 ({application._count?.fileAssets || 0})</TabsTrigger>
            <TabsTrigger value="offer">Offer</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader><CardTitle className="text-base">基本信息</CardTitle></CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">城市</span><span>{application.city || "-"}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">渠道</span><span>{application.channel || "-"}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">投递日期</span><span>{application.appliedDate ? formatDate(application.appliedDate) : "-"}</span></div>
                  {application.jobLink && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">职位链接</span>
                      <a href={application.jobLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline">
                        查看 <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-base">下一步</CardTitle></CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">行动</span><span>{application.nextAction || "未设置"}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">截止日期</span><span>{application.nextActionDueAt ? formatDate(application.nextActionDueAt) : "-"}</span></div>
                </CardContent>
              </Card>
              {application.notes && (
                <Card className="md:col-span-2">
                  <CardHeader><CardTitle className="text-base">备注</CardTitle></CardHeader>
                  <CardContent><p className="whitespace-pre-wrap text-sm">{application.notes}</p></CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="timeline">
            <div className="space-y-4">
              <Dialog open={showLogForm} onOpenChange={setShowLogForm}>
                <DialogTrigger asChild>
                  <Button>添加事件</Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader><DialogTitle>添加事件</DialogTitle></DialogHeader>
                  <LogForm
                    applicationId={params.id}
                    currentStatus={application.status}
                    onSuccess={() => { setShowLogForm(false); fetchApplication(); }}
                  />
                </DialogContent>
              </Dialog>
              <Timeline logs={application.activityLogs || []} />
            </div>
          </TabsContent>

          <TabsContent value="files">
            <div className="space-y-4">
              <FileUploader applicationId={params.id} onSuccess={fetchApplication} />
              <FileList files={application.fileAssets || []} onDelete={fetchApplication} />
            </div>
          </TabsContent>

          <TabsContent value="offer">
            <OfferCard
              applicationId={params.id}
              offer={application.offer}
              onUpdate={fetchApplication}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
