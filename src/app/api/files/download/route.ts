import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { getSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.userId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const key = searchParams.get("key");

    if (!key) {
      return NextResponse.json({ success: false, error: "缺少文件路径" }, { status: 400 });
    }

    // Security: ensure key starts with the user's ID and no path traversal
    const sanitizedKey = key.replace(/\.\./g, "").replace(/^\/+/, "");
    if (!sanitizedKey.startsWith(session.userId + "/")) {
      return NextResponse.json({ success: false, error: "无权访问此文件" }, { status: 403 });
    }

    const filePath = path.join(process.cwd(), "uploads", sanitizedKey);

    // Ensure path is within uploads directory
    const uploadsDir = path.join(process.cwd(), "uploads");
    const resolvedPath = path.resolve(filePath);
    if (!resolvedPath.startsWith(resolvedPath.includes("\\") ? uploadsDir.replace(/\//g, "\\") : uploadsDir)) {
      return NextResponse.json({ success: false, error: "无效的文件路径" }, { status: 403 });
    }

    try {
      const fileBuffer = await fs.readFile(filePath);
      const ext = path.extname(filePath).toLowerCase();
      const contentTypeMap: Record<string, string> = {
        ".pdf": "application/pdf",
        ".doc": "application/msword",
        ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".webp": "image/webp",
      };
      const contentType = contentTypeMap[ext] || "application/octet-stream";
      const fileName = path.basename(filePath);

      return new NextResponse(fileBuffer, {
        headers: {
          "Content-Type": contentType,
          "Content-Disposition": `inline; filename="${encodeURIComponent(fileName)}"`,
          "Cache-Control": "private, no-cache",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch {
      return NextResponse.json({ success: false, error: "文件不存在" }, { status: 404 });
    }
  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json({ success: false, error: "下载失败" }, { status: 500 });
  }
}
