import { auth } from "@/lib/auth";
import { getDriverById, updateDriver, deleteDriver } from "@/services";
import { driverSchema } from "@/validators/schemas";
import { canManageDrivers } from "@/lib/rbac";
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
    const driver = await getDriverById(id);
    if (!driver) return notFoundResponse("Driver not found");

    return NextResponse.json(driver);
  } catch (error) {
    return serverErrorResponse(error.message);
  }
}

export async function PUT(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();
    if (!canManageDrivers(session.user.role)) return forbiddenResponse();

    const { id } = await params;
    const body = await request.json();
    const parsed = driverSchema.partial().safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.issues[0]?.message || "Invalid data");
    }

    const driver = await updateDriver(id, parsed.data);
    return NextResponse.json(driver);
  } catch (error) {
    if (error.code === "P2002") {
      return badRequestResponse("License number must be unique");
    }
    if (error.code === "P2025") return notFoundResponse("Driver not found");
    return serverErrorResponse(error.message);
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();
    if (!canManageDrivers(session.user.role)) return forbiddenResponse();

    const { id } = await params;
    await deleteDriver(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error.code === "P2025") return notFoundResponse("Driver not found");
    return serverErrorResponse(error.message);
  }
}
