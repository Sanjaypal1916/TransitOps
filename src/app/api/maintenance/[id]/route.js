import { auth } from "@/lib/auth";
import { closeMaintenanceLog } from "@/services";
import { canManageMaintenance } from "@/lib/rbac";
import {
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
  serverErrorResponse,
} from "@/lib/api-auth";
import { NextResponse } from "next/server";

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();
    if (!canManageMaintenance(session.user.role)) return forbiddenResponse();

    const { id } = await params;
    const body = await request.json();
    const log = await closeMaintenanceLog(id, body.actualCost);
    return NextResponse.json(log);
  } catch (error) {
    if (error.code === "P2025") return notFoundResponse("Maintenance log not found");
    return serverErrorResponse(error.message);
  }
}
