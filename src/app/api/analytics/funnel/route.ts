import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { STATUS_LABELS } from "@/types";
import { AppStatus } from "@prisma/client";

const FUNNEL_ORDER: AppStatus[] = [
  "APPLIED", "OA", "HR", "TECH", "ONSITE", "OFFER",
];

export async function GET(_request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const byStatus = await prisma.application.groupBy({
      by: ["status"],
      where: { userId: session.userId, deletedAt: null },
      _count: { status: true },
    });

    const statusMap = byStatus.reduce(
      (acc, item) => {
        acc[item.status] = item._count.status;
        return acc;
      },
      {} as Record<string, number>
    );

    const funnel = FUNNEL_ORDER.map((status) => ({
      status,
      label: STATUS_LABELS[status],
      count: statusMap[status] || 0,
    }));

    // Add rejected count separately
    const rejectedCount = statusMap["REJECTED"] || 0;
    const withdrawnCount = statusMap["WITHDRAWN"] || 0;

    return NextResponse.json({
      success: true,
      data: {
        funnel,
        rejected: rejectedCount,
        withdrawn: withdrawnCount,
        draft: statusMap["DRAFT"] || 0,
        archived: statusMap["ARCHIVED"] || 0,
      },
    });
  } catch (error) {
    console.error("Analytics funnel error:", error);
    return NextResponse.json(
      { success: false, error: "获取漏斗数据失败" },
      { status: 500 }
    );
  }
}
