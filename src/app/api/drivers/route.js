import { auth } from "@/lib/auth";
import { getDrivers, createDriver, getExpiringDrivers } from "@/services";
import { driverSchema } from "@/validators/schemas";
import { canManageDrivers } from "@/lib/rbac";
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
    if (searchParams.get("expiring") === "true") {
      const drivers = await getExpiringDrivers(parseInt(searchParams.get("days") || "30"));
      return NextResponse.json({ data: drivers });
    }

    const result = await getDrivers({
      search: searchParams.get("search") || "",
      status: searchParams.get("status") || "",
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
    if (!canManageDrivers(session.user.role)) return forbiddenResponse();

    const body = await request.json();
    const parsed = driverSchema.safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.issues[0]?.message || "Invalid data");
    }

    const driver = await createDriver(parsed.data);
    return NextResponse.json(driver, { status: 201 });
  } catch (error) {
    if (error.code === "P2002") {
      return badRequestResponse("License number must be unique");
    }
    return serverErrorResponse(error.message);
  }
}
