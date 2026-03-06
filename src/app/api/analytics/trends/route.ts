import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(_request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const userId = session.userId;
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const applications = await prisma.application.findMany({
      where: {
        userId,
        deletedAt: null,
        createdAt: { gte: sixMonthsAgo },
      },
      select: { createdAt: true, status: true },
      orderBy: { createdAt: "asc" },
    });

    // Group by month
    const monthlyMap = new Map<string, number>();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthlyMap.set(key, 0);
    }

    for (const app of applications) {
      const d = new Date(app.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (monthlyMap.has(key)) {
        monthlyMap.set(key, (monthlyMap.get(key) || 0) + 1);
      }
    }

    const trends = Array.from(monthlyMap.entries()).map(([month, count]) => ({
      month,
      count,
    }));

    // Interview pass rate
    const totalApplied = await prisma.application.count({
      where: { userId, deletedAt: null, status: { not: "DRAFT" } },
    });
    const reachedOnsite = await prisma.application.count({
      where: {
        userId,
        deletedAt: null,
        status: { in: ["ONSITE", "OFFER"] },
      },
    });
    const gotOffer = await prisma.application.count({
      where: { userId, deletedAt: null, status: "OFFER" },
    });

    return NextResponse.json({
      success: true,
      data: {
        trends,
        passRate: {
          totalApplied,
          reachedOnsite,
          gotOffer,
          appliedToOnsite:
            totalApplied > 0
              ? Math.round((reachedOnsite / totalApplied) * 100)
              : 0,
          onsiteToOffer:
            reachedOnsite > 0
              ? Math.round((gotOffer / reachedOnsite) * 100)
              : 0,
        },
      },
    });
  } catch (error) {
    console.error("Analytics trends error:", error);
    return NextResponse.json(
      { success: false, error: "获取趋势数据失败" },
      { status: 500 }
    );
  }
}
