import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { applicationUpdateSchema } from "@/lib/validators";

// GET /api/applications/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const application = await prisma.application.findFirst({
      where: {
        id: params.id,
        userId: session.userId,
        deletedAt: null,
      },
      include: {
        offer: true,
        fileAssets: {
          orderBy: { createdAt: "desc" },
        },
        activityLogs: {
          orderBy: { createdAt: "desc" },
          take: 50,
          include: {
            fileAssets: true,
          },
        },
        _count: {
          select: { activityLogs: true, fileAssets: true },
        },
      },
    });

    if (!application) {
      return NextResponse.json({ success: false, error: "投递记录不存在" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: application });
  } catch (error) {
    console.error("Get application error:", error);
    return NextResponse.json({ success: false, error: "获取投递详情失败" }, { status: 500 });
  }
}

// PATCH /api/applications/[id]
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const existing = await prisma.application.findFirst({
      where: { id: params.id, userId: session.userId, deletedAt: null },
    });

    if (!existing) {
      return NextResponse.json({ success: false, error: "投递记录不存在" }, { status: 404 });
    }

    const body = await request.json();
    const result = applicationUpdateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { appliedDate, nextActionDueAt, jobLink, status, ...rest } = result.data;

    const updateData: any = {
      ...rest,
    };

    if (appliedDate !== undefined) updateData.appliedDate = appliedDate ? new Date(appliedDate) : null;
    if (nextActionDueAt !== undefined) updateData.nextActionDueAt = nextActionDueAt ? new Date(nextActionDueAt) : null;
    if (jobLink !== undefined) updateData.jobLink = jobLink || null;
    if (status !== undefined) updateData.status = status;

    const application = await prisma.application.update({
      where: { id: params.id },
      data: updateData,
    });

    // If status changed, create activity log
    if (status && status !== existing.status) {
      await prisma.activityLog.create({
        data: {
          applicationId: application.id,
          userId: session.userId,
          type: "STATUS_CHANGE",
          title: `状态变更`,
          oldStatus: existing.status,
          newStatus: status,
        },
      });
    }

    return NextResponse.json({ success: true, data: application });
  } catch (error) {
    console.error("Update application error:", error);
    return NextResponse.json({ success: false, error: "更新投递记录失败" }, { status: 500 });
  }
}

// DELETE /api/applications/[id] - Soft delete
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const existing = await prisma.application.findFirst({
      where: { id: params.id, userId: session.userId, deletedAt: null },
    });

    if (!existing) {
      return NextResponse.json({ success: false, error: "投递记录不存在" }, { status: 404 });
    }

    await prisma.application.update({
      where: { id: params.id },
      data: { deletedAt: new Date() },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete application error:", error);
    return NextResponse.json({ success: false, error: "删除投递记录失败" }, { status: 500 });
  }
}
