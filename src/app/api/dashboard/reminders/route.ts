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
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const [upcoming, overdue, noAction] = await Promise.all([
      // Upcoming: nextActionDueAt within 7 days
      prisma.application.findMany({
        where: {
          userId,
          deletedAt: null,
          status: { in: ACTIVE_STATUSES },
          nextActionDueAt: { gte: now, lte: sevenDaysLater },
        },
        orderBy: { nextActionDueAt: "asc" },
        take: 10,
        select: {
          id: true,
          companyName: true,
          jobTitle: true,
          status: true,
          nextAction: true,
          nextActionDueAt: true,
        },
      }),
      // Overdue: nextActionDueAt in the past
      prisma.application.findMany({
        where: {
          userId,
          deletedAt: null,
          status: { in: ACTIVE_STATUSES },
          nextActionDueAt: { lt: now },
        },
        orderBy: { nextActionDueAt: "asc" },
        take: 10,
        select: {
          id: true,
          companyName: true,
          jobTitle: true,
          status: true,
          nextAction: true,
          nextActionDueAt: true,
        },
      }),
      // No next action set
      prisma.application.findMany({
        where: {
          userId,
          deletedAt: null,
          status: { in: ["APPLIED", "OA", "HR", "TECH", "ONSITE"] },
          nextAction: null,
        },
        orderBy: { updatedAt: "desc" },
        take: 10,
        select: {
          id: true,
          companyName: true,
          jobTitle: true,
          status: true,
          updatedAt: true,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: { upcoming, overdue, noAction },
    });
  } catch (error) {
    console.error("Dashboard reminders error:", error);
    return NextResponse.json(
      { success: false, error: "获取提醒数据失败" },
      { status: 500 }
    );
  }
}
