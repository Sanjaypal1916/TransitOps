"use client";

import dynamic from "next/dynamic";
import { AppHeader } from "@/components/layout/app-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TripStatusBadge } from "@/components/shared/status-badges";
import {
  Truck,
  CheckCircle,
  Wrench,
  Route,
  Clock,
  Users,
  TrendingUp,
  DollarSign,
} from "lucide-react";
import { formatNumber } from "@/lib/format";

const DashboardCharts = dynamic(
  () => import("@/components/charts/dashboard-charts"),
  { ssr: false, loading: () => <Skeleton className="h-64 w-full" /> }
);

const kpiConfig = [
  { key: "activeVehicles", label: "Active Vehicles", icon: Truck },
  { key: "availableVehicles", label: "Available Vehicles", icon: CheckCircle },
  { key: "vehiclesInShop", label: "Vehicles In Shop", icon: Wrench },
  { key: "activeTrips", label: "Active Trips", icon: Route },
  { key: "pendingTrips", label: "Pending Trips", icon: Clock },
  { key: "driversOnDuty", label: "Drivers On Duty", icon: Users },
  { key: "fleetUtilization", label: "Fleet Utilization", icon: TrendingUp, suffix: "%" },
  { key: "monthlyExpenses", label: "Monthly Expenses", icon: DollarSign, prefix: "$" },
];

export default function DashboardClient({ data }) {
  return (
    <>
      <AppHeader title="Dashboard" />
      <main className="flex-1 overflow-auto p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpiConfig.map((kpi) => (
            <Card key={kpi.key}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {kpi.label}
                </CardTitle>
                <kpi.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {kpi.prefix || ""}
                  {formatNumber(data?.kpis?.[kpi.key] ?? 0)}
                  {kpi.suffix || ""}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <DashboardCharts data={data} />

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Route</TableHead>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Driver</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.recentActivity?.map((trip) => (
                    <TableRow key={trip.id}>
                      <TableCell className="font-medium">
                        {trip.source} → {trip.destination}
                      </TableCell>
                      <TableCell>{trip.vehicle?.registrationNo || "—"}</TableCell>
                      <TableCell>{trip.driver?.name || "—"}</TableCell>
                      <TableCell>
                        <TripStatusBadge status={trip.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
