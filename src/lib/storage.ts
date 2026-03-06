import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

export interface StorageProvider {
  upload(file: Buffer, key: string): Promise<void>;
  getSignedUrl(key: string, expiresIn?: number): Promise<string>;
  delete(key: string): Promise<void>;
}

class LocalStorage implements StorageProvider {
  private basePath: string;

  constructor() {
    this.basePath = path.join(process.cwd(), "uploads");
  }

  async upload(file: Buffer, key: string): Promise<void> {
    const filePath = path.join(this.basePath, key);
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(filePath, file);
  }

  async getSignedUrl(key: string): Promise<string> {
    // For local storage, return an API endpoint with a short-lived token
    const token = crypto.randomBytes(16).toString("hex");
    return `/api/files/download?key=${encodeURIComponent(key)}&token=${token}`;
  }

  async delete(key: string): Promise<void> {
    const filePath = path.join(this.basePath, key);
    try {
      await fs.unlink(filePath);
    } catch {
      // File may not exist, ignore
    }
  }
}

class COSStorage implements StorageProvider {
  private cos: any;
  private bucket: string;
  private region: string;

  constructor() {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const COS = require("cos-nodejs-sdk-v5");
    this.cos = new COS({
      SecretId: process.env.COS_SECRET_ID,
      SecretKey: process.env.COS_SECRET_KEY,
    });
    this.bucket = process.env.COS_BUCKET || "";
    this.region = process.env.COS_REGION || "";
  }

  async upload(file: Buffer, key: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.cos.putObject(
        { Bucket: this.bucket, Region: this.region, Key: key, Body: file },
        (err: any) => (err ? reject(err) : resolve())
      );
    });
  }

  async getSignedUrl(key: string, expiresIn = 60): Promise<string> {
    return new Promise((resolve, reject) => {
      this.cos.getObjectUrl(
        {
          Bucket: this.bucket,
          Region: this.region,
          Key: key,
          Sign: true,
          Expires: expiresIn,
        },
        (err: any, data: any) => (err ? reject(err) : resolve(data.Url))
      );
    });
  }

  async delete(key: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.cos.deleteObject(
        { Bucket: this.bucket, Region: this.region, Key: key },
        (err: any) => (err ? reject(err) : resolve())
      );
    });
  }
}

let storageInstance: StorageProvider | null = null;

export function getStorage(): StorageProvider {
  if (storageInstance) return storageInstance;
  if (process.env.STORAGE_TYPE === "cos") {
    storageInstance = new COSStorage();
  } else {
    storageInstance = new LocalStorage();
  }
  return storageInstance;
}

const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png", ".webp"];
const ALLOWED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
  "image/webp",
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function validateFile(fileName: string, fileType: string, fileSize: number): string | null {
  const ext = path.extname(fileName).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return `不支持的文件类型: ${ext}`;
  }
  if (!ALLOWED_TYPES.includes(fileType)) {
    return `不支持的文件类型: ${fileType}`;
  }
  if (fileSize > MAX_FILE_SIZE) {
    return "文件大小不能超过10MB";
  }
  return null;
}

export function sanitizeFileName(fileName: string): string {
  return fileName
    .replace(/[/\\:*?"<>|]/g, "_")
    .replace(/\.\./g, "_")
    .slice(0, 200);
}

export function generateStorageKey(userId: string, fileName: string): string {
  const timestamp = Date.now();
  const random = crypto.randomBytes(4).toString("hex");
  const ext = path.extname(fileName);
  const base = path.basename(fileName, ext);
  return `${userId}/${timestamp}-${random}-${sanitizeFileName(base)}${ext}`;
}
