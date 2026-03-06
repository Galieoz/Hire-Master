import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(_request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const recent = await prisma.activityLog.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        application: {
          select: { id: true, companyName: true, jobTitle: true },
        },
      },
    });

    return NextResponse.json({ success: true, data: recent });
  } catch (error) {
    console.error("Dashboard recent error:", error);
    return NextResponse.json(
      { success: false, error: "获取最近活动失败" },
      { status: 500 }
    );
  }
}
