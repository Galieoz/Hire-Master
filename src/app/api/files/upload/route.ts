import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, checkRateLimit } from "@/lib/auth";
import {
  getStorage,
  validateFile,
  generateStorageKey,
  sanitizeFileName,
} from "@/lib/storage";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    if (!checkRateLimit(`upload:${session.userId}`, 10, 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: "上传过于频繁，请稍后再试" },
        { status: 429 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const applicationId = formData.get("applicationId") as string | null;
    const activityLogId = formData.get("activityLogId") as string | null;

    if (!file) {
      return NextResponse.json({ success: false, error: "请选择文件" }, { status: 400 });
    }

    const validationError = validateFile(file.name, file.type, file.size);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
        { status: 400 }
      );
    }

    // Verify application belongs to user
    if (applicationId) {
      const app = await prisma.application.findFirst({
        where: { id: applicationId, userId: session.userId, deletedAt: null },
      });
      if (!app) {
        return NextResponse.json(
          { success: false, error: "投递记录不存在" },
          { status: 404 }
        );
      }
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileHash = crypto.createHash("md5").update(buffer).digest("hex");
    const storageKey = generateStorageKey(session.userId, file.name);

    const storage = getStorage();
    await storage.upload(buffer, storageKey);

    const fileAsset = await prisma.fileAsset.create({
      data: {
        userId: session.userId,
        applicationId: applicationId || null,
        activityLogId: activityLogId || null,
        fileName: sanitizeFileName(file.name),
        fileType: file.type,
        fileSize: file.size,
        fileHash,
        storageKey,
        storageType: process.env.STORAGE_TYPE || "local",
      },
    });

    return NextResponse.json({ success: true, data: fileAsset }, { status: 201 });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ success: false, error: "上传失败，请稍后再试" }, { status: 500 });
  }
}
