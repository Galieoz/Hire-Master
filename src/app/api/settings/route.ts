import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { z } from "zod";

const settingsUpdateSchema = z.object({
  name: z.string().min(1).max(50).optional(),
});

export async function GET() {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, email: true, name: true, createdAt: true },
    });

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    console.error("Get settings error:", error);
    return NextResponse.json({ success: false, error: "获取设置失败" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const body = await request.json();
    const result = settingsUpdateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const user = await prisma.user.update({
      where: { id: session.userId },
      data: result.data,
      select: { id: true, email: true, name: true },
    });

    // Update session name
    session.name = user.name || undefined;
    await session.save();

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    console.error("Update settings error:", error);
    return NextResponse.json({ success: false, error: "更新设置失败" }, { status: 500 });
  }
}
