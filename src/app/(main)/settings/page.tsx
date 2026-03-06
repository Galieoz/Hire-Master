"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";
import { Download, Upload } from "lucide-react";

export default function SettingsPage() {
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [importLoading, setImportLoading] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const res = await fetch("/api/settings");
      const data = await res.json();
      if (data.success) {
        setUser(data.data);
        setName(data.data.name || "");
      }
    };
    fetchUser();
  }, []);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: "成功", description: "个人信息已更新" });
        setUser(data.data);
      } else {
        toast({ title: "错误", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "错误", description: "更新失败", variant: "destructive" });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast({ title: "错误", description: "两次输入的新密码不一致", variant: "destructive" });
      return;
    }
    setPasswordLoading(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: "成功", description: "密码已修改" });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast({ title: "错误", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "错误", description: "密码修改失败", variant: "destructive" });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleExport = async (format: "json" | "csv") => {
    window.open(`/api/export?format=${format}`, "_blank");
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportLoading(true);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const applications = json.applications || json;

      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applications: Array.isArray(applications) ? applications : [] }),
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: "成功", description: data.message });
      } else {
        toast({ title: "错误", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "错误", description: "导入失败，请检查文件格式", variant: "destructive" });
    } finally {
      setImportLoading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-3xl font-bold">设置</h1>

      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle>个人信息</CardTitle>
          {user && (
            <CardDescription>
              注册于 {formatDate(user.createdAt)} · {user.email}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">邮箱</Label>
              <Input
                id="email"
                value={user?.email || ""}
                disabled
                className="text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">姓名</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="你的名字"
              />
            </div>
            <Button type="submit" disabled={profileLoading}>
              {profileLoading ? "保存中..." : "保存"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Password */}
      <Card>
        <CardHeader>
          <CardTitle>修改密码</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">当前密码</Label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPassword">新密码</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">确认新密码</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={passwordLoading}>
              {passwordLoading ? "修改中..." : "修改密码"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <CardTitle>数据管理</CardTitle>
          <CardDescription>导出或导入你的投递数据</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h4 className="text-sm font-medium mb-3">导出数据</h4>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => handleExport("json")}>
                <Download className="mr-2 h-4 w-4" />
                导出 JSON
              </Button>
              <Button variant="outline" onClick={() => handleExport("csv")}>
                <Download className="mr-2 h-4 w-4" />
                导出 CSV
              </Button>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="text-sm font-medium mb-1">导入数据</h4>
            <p className="text-xs text-muted-foreground mb-3">
              支持从本系统导出的 JSON 文件导入（最多 500 条）
            </p>
            <label className="cursor-pointer">
              <Button variant="outline" disabled={importLoading} asChild>
                <span>
                  <Upload className="mr-2 h-4 w-4" />
                  {importLoading ? "导入中..." : "选择 JSON 文件"}
                </span>
              </Button>
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleImport}
                disabled={importLoading}
              />
            </label>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
