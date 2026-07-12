import { auth } from "@/lib/auth";
import { getVehicleById, updateVehicle, deleteVehicle } from "@/services";
import { vehicleSchema } from "@/validators/schemas";
import { canManageVehicles } from "@/lib/rbac";
import {
  unauthorizedResponse,
  forbiddenResponse,
  badRequestResponse,
  notFoundResponse,
  serverErrorResponse,
} from "@/lib/api-auth";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();

    const { id } = await params;
    const vehicle = await getVehicleById(id);
    if (!vehicle) return notFoundResponse("Vehicle not found");

    return NextResponse.json(vehicle);
  } catch (error) {
    return serverErrorResponse(error.message);
  }
}

export async function PUT(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();
    if (!canManageVehicles(session.user.role)) return forbiddenResponse();

    const { id } = await params;
    const body = await request.json();
    const parsed = vehicleSchema.partial().safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.issues[0]?.message || "Invalid data");
    }

    const vehicle = await updateVehicle(id, parsed.data);
    return NextResponse.json(vehicle);
  } catch (error) {
    if (error.code === "P2002") {
      return badRequestResponse("Registration number must be unique");
    }
    if (error.code === "P2025") return notFoundResponse("Vehicle not found");
    return serverErrorResponse(error.message);
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();
    if (!canManageVehicles(session.user.role)) return forbiddenResponse();

    const { id } = await params;
    await deleteVehicle(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error.code === "P2025") return notFoundResponse("Vehicle not found");
    return serverErrorResponse(error.message);
  }
}
