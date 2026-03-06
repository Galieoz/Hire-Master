import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { z } from "zod";

const importSchema = z.object({
  applications: z.array(
    z.object({
      companyName: z.string().min(1),
      jobTitle: z.string().min(1),
      city: z.string().optional(),
      channel: z.string().optional(),
      status: z
        .enum(["DRAFT", "APPLIED", "OA", "HR", "TECH", "ONSITE", "OFFER", "REJECTED", "WITHDRAWN", "ARCHIVED"])
        .optional(),
      priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
      appliedDate: z.string().optional(),
      notes: z.string().optional(),
      nextAction: z.string().optional(),
      nextActionDueAt: z.string().optional(),
      jobLink: z.string().optional(),
    })
  ),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const body = await request.json();
    const result = importSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: "数据格式不正确: " + result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { applications } = result.data;

    if (applications.length > 500) {
      return NextResponse.json(
        { success: false, error: "单次最多导入500条记录" },
        { status: 400 }
      );
    }

    let imported = 0;
    for (const app of applications) {
      await prisma.application.create({
        data: {
          userId: session.userId,
          companyName: app.companyName,
          jobTitle: app.jobTitle,
          city: app.city,
          channel: app.channel,
          status: app.status || "DRAFT",
          priority: app.priority || "MEDIUM",
          appliedDate: app.appliedDate ? new Date(app.appliedDate) : null,
          notes: app.notes,
          nextAction: app.nextAction,
          nextActionDueAt: app.nextActionDueAt ? new Date(app.nextActionDueAt) : null,
          jobLink: app.jobLink,
        },
      });
      imported++;
    }

    return NextResponse.json({
      success: true,
      message: `成功导入 ${imported} 条记录`,
      data: { imported },
    });
  } catch (error) {
    console.error("Import error:", error);
    return NextResponse.json({ success: false, error: "导入失败" }, { status: 500 });
  }
}
