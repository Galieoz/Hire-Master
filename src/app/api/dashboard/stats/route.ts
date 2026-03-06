import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ACTIVE_STATUSES } from "@/types";

export async function GET(_request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const userId = session.userId;
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [total, activeCount, offerCount, weeklyNew, byStatus] = await Promise.all([
      prisma.application.count({
        where: { userId, deletedAt: null },
      }),
      prisma.application.count({
        where: { userId, deletedAt: null, status: { in: ACTIVE_STATUSES } },
      }),
      prisma.application.count({
        where: { userId, deletedAt: null, status: "OFFER" },
      }),
      prisma.application.count({
        where: { userId, deletedAt: null, createdAt: { gte: weekAgo } },
      }),
      prisma.application.groupBy({
        by: ["status"],
        where: { userId, deletedAt: null },
        _count: { status: true },
      }),
    ]);

    const statusCounts = byStatus.reduce(
      (acc, item) => {
        acc[item.status] = item._count.status;
        return acc;
      },
      {} as Record<string, number>
    );

    return NextResponse.json({
      success: true,
      data: { total, activeCount, offerCount, weeklyNew, statusCounts },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json(
      { success: false, error: "获取统计数据失败" },
      { status: 500 }
    );
  }
}
