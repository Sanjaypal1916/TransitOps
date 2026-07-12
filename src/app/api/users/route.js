import { auth } from "@/lib/auth";
import { getUsers, createUser, updateUser } from "@/services";
import { userSchema } from "@/validators/schemas";
import { canManageUsers } from "@/lib/rbac";
import bcrypt from "bcryptjs";
import {
  unauthorizedResponse,
  forbiddenResponse,
  badRequestResponse,
  notFoundResponse,
  serverErrorResponse,
} from "@/lib/api-auth";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();
    if (!canManageUsers(session.user.role)) return forbiddenResponse();

    const users = await getUsers();
    return NextResponse.json(users);
  } catch (error) {
    return serverErrorResponse(error.message);
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();
    if (!canManageUsers(session.user.role)) return forbiddenResponse();

    const body = await request.json();
    const parsed = userSchema.safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.issues[0]?.message || "Invalid data");
    }

    if (!parsed.data.password) {
      return badRequestResponse("Password is required for new users");
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 10);
    const user = await createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role,
      password: hashedPassword,
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    if (error.code === "P2002") {
      return badRequestResponse("Email already exists");
    }
    return serverErrorResponse(error.message);
  }
}

export async function PUT(request) {
  try {
    const session = await auth();
    if (!session?.user) return unauthorizedResponse();
    if (!canManageUsers(session.user.role)) return forbiddenResponse();

    const body = await request.json();
    const { id, ...rest } = body;
    if (!id) return badRequestResponse("User ID is required");

    const parsed = userSchema.partial().safeParse(rest);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.issues[0]?.message || "Invalid data");
    }

    const updateData = { ...parsed.data };
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    } else {
      delete updateData.password;
    }

    const user = await updateUser(id, updateData);
    return NextResponse.json(user);
  } catch (error) {
    if (error.code === "P2025") return notFoundResponse("User not found");
    return serverErrorResponse(error.message);
  }
}
