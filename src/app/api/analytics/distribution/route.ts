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

    const [byCity, byChannel] = await Promise.all([
      prisma.application.groupBy({
        by: ["city"],
        where: { userId, deletedAt: null, city: { not: null } },
        _count: { city: true },
        orderBy: { _count: { city: "desc" } },
        take: 10,
      }),
      prisma.application.groupBy({
        by: ["channel"],
        where: { userId, deletedAt: null, channel: { not: null } },
        _count: { channel: true },
        orderBy: { _count: { channel: "desc" } },
        take: 10,
      }),
    ]);

    const cityData = byCity
      .filter((item) => item.city)
      .map((item) => ({ name: item.city!, value: item._count.city }));

    const channelData = byChannel
      .filter((item) => item.channel)
      .map((item) => ({ name: item.channel!, value: item._count.channel }));

    return NextResponse.json({
      success: true,
      data: { cityData, channelData },
    });
  } catch (error) {
    console.error("Analytics distribution error:", error);
    return NextResponse.json(
      { success: false, error: "获取分布数据失败" },
      { status: 500 }
    );
  }
}
