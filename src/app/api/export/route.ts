import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") || "json";

    const applications = await prisma.application.findMany({
      where: { userId: session.userId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      include: {
        activityLogs: {
          orderBy: { createdAt: "asc" },
          select: {
            type: true,
            title: true,
            content: true,
            metadata: true,
            oldStatus: true,
            newStatus: true,
            createdAt: true,
          },
        },
        offer: true,
      },
    });

    if (format === "csv") {
      const headers = [
        "公司名称", "岗位", "城市", "渠道", "状态", "优先级",
        "投递日期", "下一步", "截止日期", "备注", "创建时间",
      ];
      const rows = applications.map((app) => [
        app.companyName,
        app.jobTitle,
        app.city || "",
        app.channel || "",
        app.status,
        app.priority,
        app.appliedDate ? new Date(app.appliedDate).toLocaleDateString("zh-CN") : "",
        app.nextAction || "",
        app.nextActionDueAt ? new Date(app.nextActionDueAt).toLocaleDateString("zh-CN") : "",
        (app.notes || "").replace(/,/g, "，").replace(/\n/g, " "),
        new Date(app.createdAt).toLocaleDateString("zh-CN"),
      ]);

      const csv = [headers, ...rows]
        .map((row) => row.map((cell) => `"${cell}"`).join(","))
        .join("\n");

      return new NextResponse("\uFEFF" + csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="hire-master-export-${Date.now()}.csv"`,
        },
      });
    }

    // JSON format
    const exportData = {
      exportedAt: new Date().toISOString(),
      version: "1.0",
      applications,
    };

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="hire-master-export-${Date.now()}.json"`,
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json({ success: false, error: "导出失败" }, { status: 500 });
  }
}
