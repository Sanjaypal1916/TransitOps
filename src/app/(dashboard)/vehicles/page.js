import { getVehicles } from "@/services";
import { serialize } from "@/lib/serialize";
import VehiclesClient from "./vehicles-client";

export const dynamic = "force-dynamic";

export default async function VehiclesPage() {
  const initialData = await getVehicles({ page: 1, limit: 10 });
  return <VehiclesClient initialData={serialize(initialData)} />;
}
