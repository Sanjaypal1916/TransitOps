import { auth } from "@/lib/auth";
import { getTrips, createTrip } from "@/services";
import { tripSchema } from "@/validators/schemas";
import { canManageTrips } from "@/lib/rbac";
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
    const result = await getTrips({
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
    if (!canManageTrips(session.user.role)) return forbiddenResponse();

    const body = await request.json();
    const parsed = tripSchema.safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.issues[0]?.message || "Invalid data");
    }

    const trip = await createTrip(parsed.data);
    return NextResponse.json(trip, { status: 201 });
  } catch (error) {
    return badRequestResponse(error.message);
  }
}
