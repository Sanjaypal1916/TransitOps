import { getDashboardStats } from "@/services";
import { serialize } from "@/lib/serialize";
import DashboardClient from "./dashboard-client";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = await getDashboardStats();
  return <DashboardClient data={serialize(data)} />;
}
