import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ vehicles: [], drivers: [] });
  }

  const { prisma } = await import("@/lib/prisma");

  const [vehicles, drivers] = await Promise.all([
    prisma.vehicle.findMany({
      where: { status: { in: ["AVAILABLE"] } },
      select: { id: true, registrationNo: true, name: true, maxLoadCapacity: true },
    }),
    prisma.driver.findMany({
      where: { status: "AVAILABLE" },
      select: { id: true, name: true, licenseNumber: true, licenseExpiry: true },
    }),
  ]);

  return NextResponse.json({ vehicles, drivers });
}
