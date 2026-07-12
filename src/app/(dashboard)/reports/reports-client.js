"use client";

import dynamic from "next/dynamic";
import { AppHeader } from "@/components/layout/app-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Download, FileSpreadsheet, FileText, Fuel, TrendingUp, DollarSign, BarChart3 } from "lucide-react";
import { EXPENSE_CATEGORY_LABELS } from "@/lib/constants";
import { formatNumber } from "@/lib/format";

const ReportsCharts = dynamic(() => import("@/components/charts/reports-charts"), {
  ssr: false,
  loading: () => (
    <div className="grid gap-6 lg:grid-cols-2">
      <Skeleton className="h-80 w-full" />
      <Skeleton className="h-80 w-full" />
    </div>
  ),
});

const kpiConfig = [
  { key: "fuelEfficiency", label: "Fuel Efficiency", suffix: " km/l", icon: Fuel },
  { key: "fleetUtilization", label: "Fleet Utilization", suffix: "%", icon: TrendingUp },
  { key: "operationalCost", label: "Operational Cost", prefix: "$", icon: DollarSign },
  { key: "vehicleROI", label: "Vehicle ROI", suffix: "%", icon: BarChart3 },
];

export default function ReportsClient({ data }) {
  const monthlyData = data?.monthlyExpenses
    ? Object.entries(data.monthlyExpenses).map(([month, amount]) => ({ month, amount }))
    : [];

  const categoryData = data?.expensesByCategory
    ? Object.entries(data.expensesByCategory).map(([category, amount]) => ({
        category: EXPENSE_CATEGORY_LABELS[category] || category,
        amount,
      }))
    : [];

  const downloadCsv = (type) => {
    window.open(`/api/reports/export/csv?type=${type}`, "_blank");
  };

  const downloadPdf = () => {
    window.open("/api/reports/export/pdf", "_blank");
  };

  return (
    <>
      <AppHeader title="Reports & Analytics" />
      <main className="flex-1 overflow-auto p-6">
        <div className="mb-6 flex justify-end gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              }
            />
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => downloadCsv("summary")}>
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                Summary Report
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => downloadCsv("vehicles")}>Vehicles</DropdownMenuItem>
              <DropdownMenuItem onClick={() => downloadCsv("drivers")}>Drivers</DropdownMenuItem>
              <DropdownMenuItem onClick={() => downloadCsv("trips")}>Trips</DropdownMenuItem>
              <DropdownMenuItem onClick={() => downloadCsv("expenses")}>Expenses</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" onClick={downloadPdf}>
            <FileText className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
        </div>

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
                  {formatNumber(data?.[kpi.key] ?? 0)}
                  {kpi.suffix || ""}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-6">
          <ReportsCharts monthlyData={monthlyData} categoryData={categoryData} />
        </div>
      </main>
    </>
  );
}
