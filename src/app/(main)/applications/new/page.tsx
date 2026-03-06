import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApplicationForm } from "@/components/applications/application-form";

export default function NewApplicationPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">新建投递</h1>
      <Card>
        <CardHeader>
          <CardTitle>投递信息</CardTitle>
        </CardHeader>
        <CardContent>
          <ApplicationForm mode="create" />
        </CardContent>
      </Card>
    </div>
  );
}
