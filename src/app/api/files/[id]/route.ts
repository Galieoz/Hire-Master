import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getStorage } from "@/lib/storage";

// GET /api/files/[id] - get download URL
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const file = await prisma.fileAsset.findFirst({
      where: { id: params.id, userId: session.userId },
    });

    if (!file) {
      return NextResponse.json({ success: false, error: "文件不存在" }, { status: 404 });
    }

    const storage = getStorage();
    const url = await storage.getSignedUrl(file.storageKey, 60);

    return NextResponse.json({ success: true, data: { url, fileName: file.fileName } });
  } catch (error) {
    console.error("Get file URL error:", error);
    return NextResponse.json(
      { success: false, error: "获取文件链接失败" },
      { status: 500 }
    );
  }
}

// DELETE /api/files/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const file = await prisma.fileAsset.findFirst({
      where: { id: params.id, userId: session.userId },
    });

    if (!file) {
      return NextResponse.json({ success: false, error: "文件不存在" }, { status: 404 });
    }

    const storage = getStorage();
    await storage.delete(file.storageKey);
    await prisma.fileAsset.delete({ where: { id: params.id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete file error:", error);
    return NextResponse.json({ success: false, error: "删除文件失败" }, { status: 500 });
  }
}
