import { auth } from "@/lib/auth";
import { getExpenses, createExpense } from "@/services";
import { expenseSchema } from "@/validators/schemas";
import { canManageFinances } from "@/lib/rbac";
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
    const result = await getExpenses({
      category: searchParams.get("category") || "",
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
    if (!canManageFinances(session.user.role)) return forbiddenResponse();

    const body = await request.json();
    const parsed = expenseSchema.safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.issues[0]?.message || "Invalid data");
    }

    const expense = await createExpense(parsed.data);
    return NextResponse.json(expense, { status: 201 });
  } catch (error) {
    return serverErrorResponse(error.message);
  }
}
