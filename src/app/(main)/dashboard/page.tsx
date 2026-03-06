"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  TrendingUp,
  Award,
  Plus,
  AlertTriangle,
  Clock,
  CheckCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/applications/status-badge";
import { formatDate } from "@/lib/utils";
import { LOG_TYPE_LABELS } from "@/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { STATUS_LABELS } from "@/types";

const STATUS_CHART_COLORS: Record<string, string> = {
  APPLIED: "#3b82f6",
  OA: "#8b5cf6",
  HR: "#f97316",
  TECH: "#6366f1",
  ONSITE: "#f59e0b",
  OFFER: "#22c55e",
};

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [reminders, setReminders] = useState<any>(null);
  const [recent, setRecent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, remindersRes, recentRes] = await Promise.all([
          fetch("/api/dashboard/stats"),
          fetch("/api/dashboard/reminders"),
          fetch("/api/dashboard/recent"),
        ]);
        const [statsData, remindersData, recentData] = await Promise.all([
          statsRes.json(),
          remindersRes.json(),
          recentRes.json(),
        ]);
        if (statsData.success) setStats(statsData.data);
        if (remindersData.success) setReminders(remindersData.data);
        if (recentData.success) setRecent(recentData.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const funnelData = stats
    ? ["APPLIED", "OA", "HR", "TECH", "ONSITE", "OFFER"].map((s) => ({
        name: STATUS_LABELS[s as keyof typeof STATUS_LABELS],
        count: stats.statusCounts[s] || 0,
        status: s,
      }))
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">仪表盘</h1>
        <Link href="/applications/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />新建投递
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">总投递数</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{loading ? "-" : stats?.total || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">进行中</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">
              {loading ? "-" : stats?.activeCount || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">已获 Offer</CardTitle>
            <Award className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {loading ? "-" : stats?.offerCount || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">本周新增</CardTitle>
            <Plus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{loading ? "-" : stats?.weeklyNew || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Funnel Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">转化漏斗</CardTitle>
          </CardHeader>
          <CardContent>
            {funnelData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={funnelData}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="数量" radius={[4, 4, 0, 0]}>
                    {funnelData.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_CHART_COLORS[entry.status] || "#94a3b8"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-48 items-center justify-center text-muted-foreground text-sm">
                暂无数据
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">最近活动</CardTitle>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <div className="text-center text-sm text-muted-foreground py-8">
                暂无活动记录
              </div>
            ) : (
              <div className="space-y-3">
                {recent.slice(0, 6).map((log: any) => (
                  <Link key={log.id} href={`/applications/${log.applicationId}`}>
                    <div className="flex items-start gap-3 rounded-md p-2 hover:bg-accent/50 transition-colors">
                      <div className="text-xs text-muted-foreground whitespace-nowrap mt-0.5">
                        {formatDate(log.createdAt)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {log.application?.companyName} · {log.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {LOG_TYPE_LABELS[log.type as keyof typeof LOG_TYPE_LABELS]}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Reminders */}
      {reminders && (
        <div className="grid gap-4 md:grid-cols-3">
          {/* Overdue */}
          <Card className={reminders.overdue.length > 0 ? "border-destructive/50" : ""}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                已逾期 ({reminders.overdue.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {reminders.overdue.length === 0 ? (
                <p className="text-xs text-muted-foreground">太棒了，没有逾期事项</p>
              ) : (
                reminders.overdue.map((app: any) => (
                  <Link key={app.id} href={`/applications/${app.id}`}>
                    <div className="rounded-md border border-destructive/20 p-2 hover:bg-destructive/5 transition-colors">
                      <p className="text-sm font-medium truncate">{app.companyName}</p>
                      <p className="text-xs text-destructive">{app.nextAction}</p>
                      <p className="text-xs text-muted-foreground">
                        截止: {formatDate(app.nextActionDueAt)}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          {/* Upcoming */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-orange-500" />
                即将到期 ({reminders.upcoming.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {reminders.upcoming.length === 0 ? (
                <p className="text-xs text-muted-foreground">未来7天无待处理事项</p>
              ) : (
                reminders.upcoming.map((app: any) => (
                  <Link key={app.id} href={`/applications/${app.id}`}>
                    <div className="rounded-md border p-2 hover:bg-accent/50 transition-colors">
                      <p className="text-sm font-medium truncate">{app.companyName}</p>
                      <p className="text-xs text-muted-foreground">{app.nextAction}</p>
                      <p className="text-xs">{formatDate(app.nextActionDueAt)}</p>
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          {/* No action */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
                待设置行动 ({reminders.noAction.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {reminders.noAction.length === 0 ? (
                <p className="text-xs text-muted-foreground">所有进行中的投递均已设置行动</p>
              ) : (
                reminders.noAction.map((app: any) => (
                  <Link key={app.id} href={`/applications/${app.id}`}>
                    <div className="rounded-md border p-2 hover:bg-accent/50 transition-colors">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium truncate">{app.companyName}</p>
                        <StatusBadge status={app.status} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        更新于 {formatDate(app.updatedAt)}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
