import { auth } from "@/lib/auth";
import { getDashboardStats } from "@/services";
import { unauthorizedResponse, serverErrorResponse } from "@/lib/api-auth";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();

    const stats = await getDashboardStats();
    return NextResponse.json(stats);
  } catch (error) {
    return serverErrorResponse(error.message);
  }
}
