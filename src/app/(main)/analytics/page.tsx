"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

const COLORS = [
  "#3b82f6", "#8b5cf6", "#f97316", "#22c55e", "#ef4444",
  "#f59e0b", "#06b6d4", "#ec4899", "#14b8a6", "#6366f1",
];

const STATUS_COLORS: Record<string, string> = {
  APPLIED: "#3b82f6",
  OA: "#8b5cf6",
  HR: "#f97316",
  TECH: "#6366f1",
  ONSITE: "#f59e0b",
  OFFER: "#22c55e",
};

export default function AnalyticsPage() {
  const [funnel, setFunnel] = useState<any>(null);
  const [distribution, setDistribution] = useState<any>(null);
  const [trends, setTrends] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [funnelRes, distRes, trendsRes] = await Promise.all([
          fetch("/api/analytics/funnel"),
          fetch("/api/analytics/distribution"),
          fetch("/api/analytics/trends"),
        ]);
        const [funnelData, distData, trendsData] = await Promise.all([
          funnelRes.json(),
          distRes.json(),
          trendsRes.json(),
        ]);
        if (funnelData.success) setFunnel(funnelData.data);
        if (distData.success) setDistribution(distData.data);
        if (trendsData.success) setTrends(trendsData.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">加载中...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">数据分析</h1>

      {/* Funnel */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">投递转化漏斗</CardTitle>
          </CardHeader>
          <CardContent>
            {funnel?.funnel && funnel.funnel.some((f: any) => f.count > 0) ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={funnel.funnel}>
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip formatter={(v: any) => [v, "数量"]} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {funnel.funnel.map((entry: any) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] || "#94a3b8"}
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

        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">月度投递趋势</CardTitle>
          </CardHeader>
          <CardContent>
            {trends?.trends && trends.trends.some((t: any) => t.count > 0) ? (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trends.trends}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="count"
                    name="投递数"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-48 items-center justify-center text-muted-foreground text-sm">
                暂无数据
              </div>
            )}
          </CardContent>
        </Card>

        {/* City Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">城市分布</CardTitle>
          </CardHeader>
          <CardContent>
            {distribution?.cityData?.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={distribution.cityData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    labelLine={false}
                  >
                    {distribution.cityData.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-48 items-center justify-center text-muted-foreground text-sm">
                暂无数据（请为投递添加城市信息）
              </div>
            )}
          </CardContent>
        </Card>

        {/* Channel Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">渠道分布</CardTitle>
          </CardHeader>
          <CardContent>
            {distribution?.channelData?.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={distribution.channelData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    labelLine={false}
                  >
                    {distribution.channelData.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-48 items-center justify-center text-muted-foreground text-sm">
                暂无数据（请为投递添加渠道信息）
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pass Rate */}
      {trends?.passRate && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">面试通过率</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center p-4 rounded-lg bg-muted">
                <div className="text-3xl font-bold">{trends.passRate.totalApplied}</div>
                <div className="text-sm text-muted-foreground mt-1">有效投递总数</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted">
                <div className="text-3xl font-bold text-purple-600">
                  {trends.passRate.appliedToOnsite}%
                </div>
                <div className="text-sm text-muted-foreground mt-1">投递 → 现场面通过率</div>
                <div className="text-xs text-muted-foreground">
                  {trends.passRate.reachedOnsite} 场现场面
                </div>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted">
                <div className="text-3xl font-bold text-green-600">
                  {trends.passRate.onsiteToOffer}%
                </div>
                <div className="text-sm text-muted-foreground mt-1">现场面 → Offer 转化率</div>
                <div className="text-xs text-muted-foreground">
                  {trends.passRate.gotOffer} 个 Offer
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
