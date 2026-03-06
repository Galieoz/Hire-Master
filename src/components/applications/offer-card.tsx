"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

interface OfferCardProps {
  applicationId: string;
  offer: any | null;
  onUpdate: () => void;
}

export function OfferCard({ applicationId, offer, onUpdate }: OfferCardProps) {
  const { toast } = useToast();
  const [editing, setEditing] = useState(!offer);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    baseSalary: offer?.baseSalary ?? "",
    bonus: offer?.bonus ?? "",
    signOn: offer?.signOn ?? "",
    rsu: offer?.rsu ?? "",
    currency: offer?.currency || "CNY",
    salaryPeriod: offer?.salaryPeriod || "monthly",
    level: offer?.level || "",
    location: offer?.location || "",
    notes: offer?.notes || "",
  });

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const calculateTotal = (data: typeof form) => {
    const base = Number(data.baseSalary) || 0;
    const bonus = Number(data.bonus) || 0;
    const signOn = Number(data.signOn) || 0;
    const rsu = Number(data.rsu) || 0;
    const annual = data.salaryPeriod === "monthly" ? base * 12 : base;
    return annual + bonus + signOn + rsu;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload: Record<string, any> = {
        currency: form.currency,
        salaryPeriod: form.salaryPeriod,
        level: form.level || undefined,
        location: form.location || undefined,
        notes: form.notes || undefined,
      };
      if (form.baseSalary !== "") payload.baseSalary = Number(form.baseSalary);
      if (form.bonus !== "") payload.bonus = Number(form.bonus);
      if (form.signOn !== "") payload.signOn = Number(form.signOn);
      if (form.rsu !== "") payload.rsu = Number(form.rsu);

      const res = await fetch(`/api/applications/${applicationId}/offer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        toast({ title: "成功", description: "Offer 信息已保存" });
        setEditing(false);
        onUpdate();
      } else {
        toast({ title: "错误", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "错误", description: "保存失败，请稍后再试", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (!editing && offer) {
    const total = calculateTotal({
      baseSalary: offer.baseSalary ?? "",
      bonus: offer.bonus ?? "",
      signOn: offer.signOn ?? "",
      rsu: offer.rsu ?? "",
      currency: offer.currency,
      salaryPeriod: offer.salaryPeriod,
      level: offer.level,
      location: offer.location,
      notes: offer.notes,
    });
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Offer 信息</CardTitle>
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            编辑
          </Button>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {offer.baseSalary != null && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">基本薪资</span>
              <span>
                {offer.baseSalary.toLocaleString()} {offer.currency}/
                {offer.salaryPeriod === "monthly" ? "月" : "年"}
              </span>
            </div>
          )}
          {offer.bonus > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">年终奖</span>
              <span>{offer.bonus.toLocaleString()} {offer.currency}</span>
            </div>
          )}
          {offer.signOn > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">签字费</span>
              <span>{offer.signOn.toLocaleString()} {offer.currency}</span>
            </div>
          )}
          {offer.rsu > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">RSU（年均）</span>
              <span>{offer.rsu.toLocaleString()} {offer.currency}</span>
            </div>
          )}
          {offer.level && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">职级</span>
              <span>{offer.level}</span>
            </div>
          )}
          {offer.location && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">工作地点</span>
              <span>{offer.location}</span>
            </div>
          )}
          <div className="border-t pt-3 flex justify-between font-semibold text-base">
            <span>年度总包估算</span>
            <span className="text-green-600 dark:text-green-400">
              {total.toLocaleString()} {offer.currency}
            </span>
          </div>
          {offer.notes && (
            <p className="text-muted-foreground whitespace-pre-wrap border-t pt-2 text-xs">
              {offer.notes}
            </p>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {offer ? "编辑 Offer" : "添加 Offer 信息"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>基本薪资</Label>
              <Input
                type="number"
                min="0"
                value={form.baseSalary}
                onChange={(e) => handleChange("baseSalary", e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label>薪资周期</Label>
              <Select
                value={form.salaryPeriod}
                onValueChange={(v) => handleChange("salaryPeriod", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">月薪</SelectItem>
                  <SelectItem value="annual">年薪</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>年终奖</Label>
              <Input
                type="number"
                min="0"
                value={form.bonus}
                onChange={(e) => handleChange("bonus", e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label>签字费</Label>
              <Input
                type="number"
                min="0"
                value={form.signOn}
                onChange={(e) => handleChange("signOn", e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label>RSU（年均）</Label>
              <Input
                type="number"
                min="0"
                value={form.rsu}
                onChange={(e) => handleChange("rsu", e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label>币种</Label>
              <Select
                value={form.currency}
                onValueChange={(v) => handleChange("currency", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CNY">CNY (人民币)</SelectItem>
                  <SelectItem value="USD">USD (美元)</SelectItem>
                  <SelectItem value="EUR">EUR (欧元)</SelectItem>
                  <SelectItem value="GBP">GBP (英镑)</SelectItem>
                  <SelectItem value="HKD">HKD (港币)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>职级</Label>
              <Input
                value={form.level}
                onChange={(e) => handleChange("level", e.target.value)}
                placeholder="如：P6、T4、L5"
              />
            </div>
            <div className="space-y-2">
              <Label>工作地点</Label>
              <Input
                value={form.location}
                onChange={(e) => handleChange("location", e.target.value)}
                placeholder="如：北京"
              />
            </div>
          </div>

          <div className="rounded-lg bg-muted p-3 text-center">
            <span className="text-sm text-muted-foreground">年度总包估算：</span>
            <span className="text-xl font-bold ml-2">
              {calculateTotal(form).toLocaleString()} {form.currency}
            </span>
          </div>

          <div className="space-y-2">
            <Label>备注</Label>
            <Textarea
              value={form.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              rows={3}
              placeholder="其他说明（福利、股票归属期等）..."
            />
          </div>

          <div className="flex gap-3">
            <Button type="submit" disabled={loading}>
              {loading ? "保存中..." : "保存 Offer"}
            </Button>
            {offer && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(false)}
              >
                取消
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
