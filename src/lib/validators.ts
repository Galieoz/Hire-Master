import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("请输入有效的邮箱地址"),
  password: z
    .string()
    .min(8, "密码至少8个字符")
    .max(100, "密码最多100个字符"),
  name: z.string().min(1, "请输入姓名").max(50, "姓名最多50个字符").optional(),
});

export const loginSchema = z.object({
  email: z.string().email("请输入有效的邮箱地址"),
  password: z.string().min(1, "请输入密码"),
});

export const applicationCreateSchema = z.object({
  companyName: z.string().min(1, "请输入公司名称").max(100),
  jobTitle: z.string().min(1, "请输入岗位名称").max(100),
  city: z.string().max(50).optional(),
  appliedDate: z.string().optional(),
  channel: z.string().max(50).optional(),
  jobLink: z.string().url("请输入有效的链接").max(500).optional().or(z.literal("")),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  status: z.enum(["DRAFT", "APPLIED", "OA", "HR", "TECH", "ONSITE", "OFFER", "REJECTED", "WITHDRAWN", "ARCHIVED"]).optional(),
  notes: z.string().max(2000).optional(),
  nextAction: z.string().max(200).optional(),
  nextActionDueAt: z.string().optional(),
});

export const applicationUpdateSchema = applicationCreateSchema.partial();

export const activityLogCreateSchema = z.object({
  type: z.enum(["STATUS_CHANGE", "INTERVIEW", "COMMUNICATION", "REVIEW", "NOTE", "FILE_UPLOAD"]),
  title: z.string().min(1, "请输入标题").max(200),
  content: z.string().max(5000).optional(),
  metadata: z.record(z.unknown()).optional(),
  newStatus: z.enum(["DRAFT", "APPLIED", "OA", "HR", "TECH", "ONSITE", "OFFER", "REJECTED", "WITHDRAWN", "ARCHIVED"]).optional(),
});

export const offerSchema = z.object({
  baseSalary: z.number().min(0).optional(),
  bonus: z.number().min(0).optional(),
  signOn: z.number().min(0).optional(),
  rsu: z.number().min(0).optional(),
  currency: z.string().max(10).optional(),
  salaryPeriod: z.enum(["monthly", "annual"]).optional(),
  level: z.string().max(50).optional(),
  location: z.string().max(100).optional(),
  notes: z.string().max(2000).optional(),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "请输入当前密码"),
  newPassword: z
    .string()
    .min(8, "密码至少8个字符")
    .max(100, "密码最多100个字符"),
});
