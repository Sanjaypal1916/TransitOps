import { auth } from "@/lib/auth";
import { getReportStats, getVehicles, getDrivers, getTrips, getExpenses } from "@/services";
import { canViewReports } from "@/lib/rbac";
import { unauthorizedResponse, forbiddenResponse, serverErrorResponse } from "@/lib/api-auth";
import { NextResponse } from "next/server";

function toCsv(rows, headers) {
  const headerLine = headers.map((h) => h.label).join(",");
  const dataLines = rows.map((row) =>
    headers.map((h) => {
      const val = h.get(row);
      const str = val == null ? "" : String(val);
      return str.includes(",") ? `"${str.replace(/"/g, '""')}"` : str;
    }).join(",")
  );
  return [headerLine, ...dataLines].join("\n");
}

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();
    if (!canViewReports(session.user.role)) return forbiddenResponse();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "summary";

    let csv = "";
    let filename = "transitops-export.csv";

    if (type === "vehicles") {
      const { data } = await getVehicles({ limit: 1000 });
      csv = toCsv(data, [
        { label: "Registration", get: (r) => r.registrationNo },
        { label: "Name", get: (r) => r.name },
        { label: "Type", get: (r) => r.type },
        { label: "Capacity", get: (r) => r.maxLoadCapacity },
        { label: "Odometer", get: (r) => r.odometer },
        { label: "Status", get: (r) => r.status },
      ]);
      filename = "vehicles.csv";
    } else if (type === "drivers") {
      const { data } = await getDrivers({ limit: 1000 });
      csv = toCsv(data, [
        { label: "Name", get: (r) => r.name },
        { label: "License", get: (r) => r.licenseNumber },
        { label: "Category", get: (r) => r.licenseCategory },
        { label: "Expiry", get: (r) => new Date(r.licenseExpiry).toLocaleDateString() },
        { label: "Safety Score", get: (r) => r.safetyScore },
        { label: "Status", get: (r) => r.status },
      ]);
      filename = "drivers.csv";
    } else if (type === "trips") {
      const { data } = await getTrips({ limit: 1000 });
      csv = toCsv(data, [
        { label: "Source", get: (r) => r.source },
        { label: "Destination", get: (r) => r.destination },
        { label: "Vehicle", get: (r) => r.vehicle?.registrationNo || "" },
        { label: "Driver", get: (r) => r.driver?.name || "" },
        { label: "Cargo Weight", get: (r) => r.cargoWeight },
        { label: "Distance", get: (r) => r.plannedDistance },
        { label: "Revenue", get: (r) => r.revenue },
        { label: "Status", get: (r) => r.status },
      ]);
      filename = "trips.csv";
    } else if (type === "expenses") {
      const { data } = await getExpenses({ limit: 1000 });
      csv = toCsv(data, [
        { label: "Category", get: (r) => r.category },
        { label: "Description", get: (r) => r.description || "" },
        { label: "Amount", get: (r) => r.amount },
        { label: "Date", get: (r) => new Date(r.date).toLocaleDateString() },
        { label: "Status", get: (r) => r.status },
      ]);
      filename = "expenses.csv";
    } else {
      const stats = await getReportStats();
      csv = toCsv(
        [
          { metric: "Fuel Efficiency (km/l)", value: stats.fuelEfficiency },
          { metric: "Fleet Utilization (%)", value: stats.fleetUtilization },
          { metric: "Operational Cost ($)", value: stats.operationalCost },
          { metric: "Vehicle ROI (%)", value: stats.vehicleROI },
        ],
        [
          { label: "Metric", get: (r) => r.metric },
          { label: "Value", get: (r) => r.value },
        ]
      );
      filename = "reports-summary.csv";
    }

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    return serverErrorResponse(error.message);
  }
}
