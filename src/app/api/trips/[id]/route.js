import { auth } from "@/lib/auth";
import { getTripById, updateTrip, deleteTrip } from "@/services";
import { tripSchema } from "@/validators/schemas";
import { canManageTrips } from "@/lib/rbac";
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
    const trip = await getTripById(id);
    if (!trip) return notFoundResponse("Trip not found");

    return NextResponse.json(trip);
  } catch (error) {
    return serverErrorResponse(error.message);
  }
}

export async function PUT(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();
    if (!canManageTrips(session.user.role)) return forbiddenResponse();

    const { id } = await params;
    const body = await request.json();
    const parsed = tripSchema.partial().safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.issues[0]?.message || "Invalid data");
    }

    const trip = await updateTrip(id, parsed.data);
    return NextResponse.json(trip);
  } catch (error) {
    return badRequestResponse(error.message);
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();
    if (!canManageTrips(session.user.role)) return forbiddenResponse();

    const { id } = await params;
    await deleteTrip(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error.code === "P2025") return notFoundResponse("Trip not found");
    return serverErrorResponse(error.message);
  }
}
