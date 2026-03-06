import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { offerSchema } from "@/lib/validators";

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

    const offer = await prisma.offer.findUnique({
      where: { applicationId: params.id },
    });

    return NextResponse.json({ success: true, data: offer });
  } catch (error) {
    console.error("Get offer error:", error);
    return NextResponse.json({ success: false, error: "获取Offer信息失败" }, { status: 500 });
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
    const result = offerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const offer = await prisma.offer.upsert({
      where: { applicationId: params.id },
      create: { ...result.data, applicationId: params.id },
      update: result.data,
    });

    return NextResponse.json({ success: true, data: offer });
  } catch (error) {
    console.error("Save offer error:", error);
    return NextResponse.json({ success: false, error: "保存Offer信息失败" }, { status: 500 });
  }
}
