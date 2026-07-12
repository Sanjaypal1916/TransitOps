import { auth } from "@/lib/auth";
import { getVehicles, createVehicle } from "@/services";
import { vehicleSchema } from "@/validators/schemas";
import { canManageVehicles } from "@/lib/rbac";
import {
  unauthorizedResponse,
  forbiddenResponse,
  badRequestResponse,
  serverErrorResponse,
} from "@/lib/api-auth";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();

    const { searchParams } = new URL(request.url);
    const result = await getVehicles({
      search: searchParams.get("search") || "",
      status: searchParams.get("status") || "",
      type: searchParams.get("type") || "",
      page: parseInt(searchParams.get("page") || "1"),
      limit: parseInt(searchParams.get("limit") || "10"),
    });

    return NextResponse.json(result);
  } catch (error) {
    return serverErrorResponse(error.message);
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();
    if (!canManageVehicles(session.user.role)) return forbiddenResponse();

    const body = await request.json();
    const parsed = vehicleSchema.safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.issues[0]?.message || "Invalid data");
    }

    const vehicle = await createVehicle(parsed.data);
    return NextResponse.json(vehicle, { status: 201 });
  } catch (error) {
    if (error.code === "P2002") {
      return badRequestResponse("Registration number must be unique");
    }
    return serverErrorResponse(error.message);
  }
}
