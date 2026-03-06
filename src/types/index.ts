import { AppStatus, Priority, LogType } from "@prisma/client";

export type { AppStatus, Priority, LogType };

export interface SessionData {
  userId: string;
  email: string;
  name?: string;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export const STATUS_LABELS: Record<AppStatus, string> = {
  DRAFT: "草稿",
  APPLIED: "已投递",
  OA: "笔试",
  HR: "HR面",
  TECH: "技术面",
  ONSITE: "现场面",
  OFFER: "已录用",
  REJECTED: "已拒绝",
  WITHDRAWN: "已撤回",
  ARCHIVED: "已归档",
};

export const STATUS_COLORS: Record<AppStatus, string> = {
  DRAFT: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  APPLIED: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  OA: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  HR: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
  TECH: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300",
  ONSITE: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  OFFER: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  REJECTED: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  WITHDRAWN: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
  ARCHIVED: "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  LOW: "低",
  MEDIUM: "中",
  HIGH: "高",
  URGENT: "紧急",
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  LOW: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  MEDIUM: "bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400",
  HIGH: "bg-orange-100 text-orange-600 dark:bg-orange-900 dark:text-orange-400",
  URGENT: "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400",
};

export const LOG_TYPE_LABELS: Record<LogType, string> = {
  STATUS_CHANGE: "状态变更",
  INTERVIEW: "面试",
  COMMUNICATION: "沟通",
  REVIEW: "复盘",
  NOTE: "笔记",
  FILE_UPLOAD: "文件上传",
};

export const ACTIVE_STATUSES: AppStatus[] = [
  "DRAFT", "APPLIED", "OA", "HR", "TECH", "ONSITE", "OFFER",
];

export const CHANNELS = [
  "官网", "Boss直聘", "猎聘", "拉勾", "脉脉", "内推", "LinkedIn", "邮件", "其他",
];
