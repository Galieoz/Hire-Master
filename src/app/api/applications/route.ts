import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { applicationCreateSchema } from "@/lib/validators";
import { AppStatus } from "@prisma/client";

// GET /api/applications - List with pagination, filtering, search, sorting
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("pageSize") || "20")));
    const status = searchParams.get("status") as AppStatus | null;
    const priority = searchParams.get("priority");
    const search = searchParams.get("search");
    const sortBy = searchParams.get("sortBy") || "updatedAt";
    const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";
    const city = searchParams.get("city");
    const channel = searchParams.get("channel");

    const where: any = {
      userId: session.userId,
      deletedAt: null,
    };

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (city) where.city = city;
    if (channel) where.channel = channel;
    if (search) {
      where.OR = [
        { companyName: { contains: search, mode: "insensitive" } },
        { jobTitle: { contains: search, mode: "insensitive" } },
      ];
    }

    const orderBy: any = {};
    const allowedSortFields = ["updatedAt", "createdAt", "companyName", "appliedDate", "status", "priority"];
    if (allowedSortFields.includes(sortBy)) {
      orderBy[sortBy] = sortOrder;
    } else {
      orderBy.updatedAt = "desc";
    }

    const [data, total] = await Promise.all([
      prisma.application.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          offer: { select: { id: true, baseSalary: true, currency: true } },
          _count: { select: { activityLogs: true, fileAssets: true } },
        },
      }),
      prisma.application.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        data,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("List applications error:", error);
    return NextResponse.json({ success: false, error: "获取投递列表失败" }, { status: 500 });
  }
}

// POST /api/applications - Create
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const body = await request.json();
    const result = applicationCreateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { appliedDate, nextActionDueAt, jobLink, ...rest } = result.data;

    const application = await prisma.application.create({
      data: {
        ...rest,
        jobLink: jobLink || null,
        appliedDate: appliedDate ? new Date(appliedDate) : null,
        nextActionDueAt: nextActionDueAt ? new Date(nextActionDueAt) : null,
        userId: session.userId,
      },
    });

    // Create initial activity log
    await prisma.activityLog.create({
      data: {
        applicationId: application.id,
        userId: session.userId,
        type: "STATUS_CHANGE",
        title: "创建投递记录",
        newStatus: application.status,
      },
    });

    return NextResponse.json({ success: true, data: application }, { status: 201 });
  } catch (error) {
    console.error("Create application error:", error);
    return NextResponse.json({ success: false, error: "创建投递记录失败" }, { status: 500 });
  }
}
