import { connection } from "next/server";
import { Card, PageHeader } from "@/components/ui";
import { requireOwner } from "@/lib/owner";
import { rollYear } from "@/lib/roll-number";
import { NewInstituteForm } from "../../forms";

export const instant = false;

export default async function Page() {
  await requireOwner();
  await connection();
  return (
    <div>
      <PageHeader title="Add an institute" subtitle="It starts with a 14-day trial. Its data stays separate from every other institute." />
      <Card className="max-w-4xl"><NewInstituteForm year={rollYear()} /></Card>
    </div>
  );
}
