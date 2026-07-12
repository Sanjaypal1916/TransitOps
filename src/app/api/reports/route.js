import { auth } from "@/lib/auth";
import { getReportStats } from "@/services";
import { canViewReports } from "@/lib/rbac";
import { unauthorizedResponse, forbiddenResponse, serverErrorResponse } from "@/lib/api-auth";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();
    if (!canViewReports(session.user.role)) return forbiddenResponse();

    const stats = await getReportStats();
    return NextResponse.json(stats);
  } catch (error) {
    return serverErrorResponse(error.message);
  }
}
