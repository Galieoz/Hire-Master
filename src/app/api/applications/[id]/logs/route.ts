import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { activityLogCreateSchema } from "@/lib/validators";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const app = await prisma.application.findFirst({
      where: { id: params.id, userId: session.userId, deletedAt: null },
    });
    if (!app) {
      return NextResponse.json({ success: false, error: "投递记录不存在" }, { status: 404 });
    }

    const logs = await prisma.activityLog.findMany({
      where: { applicationId: params.id },
      orderBy: { createdAt: "desc" },
      include: { fileAssets: true },
    });

    return NextResponse.json({ success: true, data: logs });
  } catch (error) {
    console.error("Get logs error:", error);
    return NextResponse.json({ success: false, error: "获取事件列表失败" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const app = await prisma.application.findFirst({
      where: { id: params.id, userId: session.userId, deletedAt: null },
    });
    if (!app) {
      return NextResponse.json({ success: false, error: "投递记录不存在" }, { status: 404 });
    }

    const body = await request.json();
    const result = activityLogCreateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { newStatus, metadata, ...logData } = result.data;

    const log = await prisma.activityLog.create({
      data: {
        ...logData,
        applicationId: params.id,
        userId: session.userId,
        oldStatus: newStatus ? app.status : undefined,
        newStatus: newStatus || undefined,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        metadata: metadata ? (metadata as any) : undefined,
      },
    });

    // Update application status if changed
    if (newStatus && newStatus !== app.status) {
      await prisma.application.update({
        where: { id: params.id },
        data: { status: newStatus },
      });
    }

    return NextResponse.json({ success: true, data: log }, { status: 201 });
  } catch (error) {
    console.error("Create log error:", error);
    return NextResponse.json({ success: false, error: "创建事件失败" }, { status: 500 });
  }
}
