import { auth } from "@/lib/auth";
import { getReportStats } from "@/services";
import { canViewReports } from "@/lib/rbac";
import { unauthorizedResponse, forbiddenResponse, serverErrorResponse } from "@/lib/api-auth";
import { NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();
    if (!canViewReports(session.user.role)) return forbiddenResponse();

    const stats = await getReportStats();
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.text("TransitOps - Analytics Report", 14, 20);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28);

    autoTable(doc, {
      startY: 35,
      head: [["Metric", "Value"]],
      body: [
        ["Fuel Efficiency (km/l)", String(stats.fuelEfficiency)],
        ["Fleet Utilization (%)", `${stats.fleetUtilization}%`],
        ["Operational Cost", `$${stats.operationalCost.toLocaleString()}`],
        ["Vehicle ROI (%)", `${stats.vehicleROI}%`],
        ["Total Revenue", `$${stats.totalRevenue.toLocaleString()}`],
        ["Total Distance (km)", String(stats.totalDistance)],
        ["Total Fuel (L)", String(stats.totalFuel)],
      ],
    });

    const categoryRows = Object.entries(stats.expensesByCategory).map(([cat, amt]) => [
      cat,
      `$${amt.toLocaleString()}`,
    ]);

    if (categoryRows.length) {
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 10,
        head: [["Expense Category", "Amount"]],
        body: categoryRows,
      });
    }

    const pdfBuffer = Buffer.from(doc.output("arraybuffer"));

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="transitops-report.pdf"',
      },
    });
  } catch (error) {
    return serverErrorResponse(error.message);
  }
}
