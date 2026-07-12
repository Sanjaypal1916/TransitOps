import { getReportStats } from "@/services";
import { serialize } from "@/lib/serialize";
import ReportsClient from "./reports-client";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const data = await getReportStats();
  return <ReportsClient data={serialize(data)} />;
}
