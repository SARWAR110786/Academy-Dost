import { Card, CardHeader, PageHeader } from "@/components/ui";
import { requireOwner } from "@/lib/owner";
import { OwnerPasswordForm } from "../../forms";

export const instant = false;

export default async function Page() {
  const owner = await requireOwner();
  return (
    <div>
      <PageHeader title="My account" subtitle={`${owner.name}, ${owner.email}`} />
      <Card className="max-w-3xl"><CardHeader title="Change password" /><OwnerPasswordForm /></Card>
    </div>
  );
}
