import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@transitops.com" },
    update: {},
    create: {
      email: "admin@transitops.com",
      password: hashedPassword,
      name: "System Admin",
      role: "ADMIN",
    },
  });

  const users = [
  { email: "fleet@transitops.com", name: "Fleet Manager", role: "FLEET_MANAGER", password: "fleet123" },
  { email: "dispatch@transitops.com", name: "Dispatcher", role: "DISPATCHER", password: "dispatch123" },
  { email: "safety@transitops.com", name: "Safety Officer", role: "SAFETY_OFFICER", password: "safety123" },
  { email: "finance@transitops.com", name: "Financial Analyst", role: "FINANCIAL_ANALYST", password: "finance123" },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        name: u.name,
        role: u.role,
        password: await bcrypt.hash(u.password, 10),
      },
    });
  }

  const vehicles = await Promise.all([
    prisma.vehicle.upsert({
      where: { registrationNo: "ABC-1234" },
      update: {},
      create: {
        registrationNo: "ABC-1234",
        name: "Freightliner Cascadia",
        type: "Heavy Truck",
        maxLoadCapacity: 20,
        odometer: 125000,
        acquisitionCost: 85000,
        status: "AVAILABLE",
      },
    }),
    prisma.vehicle.upsert({
      where: { registrationNo: "XYZ-5678" },
      update: {},
      create: {
        registrationNo: "XYZ-5678",
        name: "Volvo VNL",
        type: "Heavy Truck",
        maxLoadCapacity: 18,
        odometer: 98000,
        acquisitionCost: 78000,
        status: "AVAILABLE",
      },
    }),
    prisma.vehicle.upsert({
      where: { registrationNo: "DEF-9012" },
      update: {},
      create: {
        registrationNo: "DEF-9012",
        name: "Kenworth T680",
        type: "Medium Truck",
        maxLoadCapacity: 12,
        odometer: 67000,
        acquisitionCost: 55000,
        status: "IN_SHOP",
      },
    }),
    prisma.vehicle.upsert({
      where: { registrationNo: "GHI-3456" },
      update: {},
      create: {
        registrationNo: "GHI-3456",
        name: "Peterbilt 579",
        type: "Heavy Truck",
        maxLoadCapacity: 22,
        odometer: 210000,
        acquisitionCost: 92000,
        status: "RETIRED",
      },
    }),
    prisma.vehicle.upsert({
      where: { registrationNo: "JKL-7890" },
      update: {},
      create: {
        registrationNo: "JKL-7890",
        name: "International LT",
        type: "Light Truck",
        maxLoadCapacity: 8,
        odometer: 45000,
        acquisitionCost: 42000,
        status: "AVAILABLE",
      },
    }),
  ]);

  const drivers = await Promise.all([
    prisma.driver.upsert({
      where: { licenseNumber: "DL-10001" },
      update: {},
      create: {
        name: "John Smith",
        licenseNumber: "DL-10001",
        licenseCategory: "CDL-A",
        licenseExpiry: new Date("2027-06-15"),
        contactNumber: "+1-555-0101",
        safetyScore: 95,
        status: "AVAILABLE",
      },
    }),
    prisma.driver.upsert({
      where: { licenseNumber: "DL-10002" },
      update: {},
      create: {
        name: "Maria Garcia",
        licenseNumber: "DL-10002",
        licenseCategory: "CDL-A",
        licenseExpiry: new Date("2026-08-20"),
        contactNumber: "+1-555-0102",
        safetyScore: 88,
        status: "AVAILABLE",
      },
    }),
    prisma.driver.upsert({
      where: { licenseNumber: "DL-10003" },
      update: {},
      create: {
        name: "Robert Johnson",
        licenseNumber: "DL-10003",
        licenseCategory: "CDL-B",
        licenseExpiry: new Date("2026-07-18"),
        contactNumber: "+1-555-0103",
        safetyScore: 72,
        status: "OFF_DUTY",
      },
    }),
    prisma.driver.upsert({
      where: { licenseNumber: "DL-10004" },
      update: {},
      create: {
        name: "Sarah Williams",
        licenseNumber: "DL-10004",
        licenseCategory: "CDL-A",
        licenseExpiry: new Date("2025-07-20"),
        contactNumber: "+1-555-0104",
        safetyScore: 91,
        status: "AVAILABLE",
      },
    }),
    prisma.driver.upsert({
      where: { licenseNumber: "DL-10005" },
      update: {},
      create: {
        name: "James Brown",
        licenseNumber: "DL-10005",
        licenseCategory: "CDL-A",
        licenseExpiry: new Date("2027-01-10"),
        contactNumber: "+1-555-0105",
        safetyScore: 45,
        status: "SUSPENDED",
      },
    }),
  ]);

  await prisma.trip.createMany({
    data: [
      {
        source: "Chicago, IL",
        destination: "Detroit, MI",
        vehicleId: vehicles[0].id,
        driverId: drivers[0].id,
        cargoWeight: 15,
        plannedDistance: 280,
        revenue: 3500,
        status: "DISPATCHED",
        dispatchedAt: new Date(),
      },
      {
        source: "New York, NY",
        destination: "Boston, MA",
        cargoWeight: 10,
        plannedDistance: 215,
        revenue: 2800,
        status: "DRAFT",
      },
      {
        source: "Los Angeles, CA",
        destination: "San Francisco, CA",
        vehicleId: vehicles[1].id,
        driverId: drivers[1].id,
        cargoWeight: 12,
        plannedDistance: 380,
        revenue: 4200,
        status: "COMPLETED",
        dispatchedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
    ],
    skipDuplicates: true,
  });

  await prisma.maintenanceLog.create({
    data: {
      vehicleId: vehicles[2].id,
      maintenanceType: "Engine Repair",
      description: "Turbocharger replacement",
      estimatedCost: 4500,
      status: "IN_PROGRESS",
    },
  });

  await prisma.fuelLog.createMany({
    data: [
      { vehicleId: vehicles[0].id, liters: 120, cost: 180, date: new Date() },
      { vehicleId: vehicles[1].id, liters: 95, cost: 142.5, date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
      { vehicleId: vehicles[0].id, liters: 110, cost: 165, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
    ],
  });

  await prisma.expense.createMany({
    data: [
      { category: "FUEL", description: "Monthly fuel", amount: 12500, date: new Date() },
      { category: "MAINTENANCE", description: "Scheduled maintenance", amount: 8200, date: new Date() },
      { category: "TOLL", description: "Highway tolls", amount: 3400, date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
      { category: "INSURANCE", description: "Fleet insurance", amount: 15000, date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
      { category: "OTHER", description: "Miscellaneous", amount: 1200, date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
    ],
  });

  // Update dispatched trip vehicle/driver status
  await prisma.vehicle.update({
    where: { id: vehicles[0].id },
    data: { status: "ON_TRIP" },
  });
  await prisma.driver.update({
    where: { id: drivers[0].id },
    data: { status: "ON_TRIP" },
  });

  console.log("Seed completed. Admin:", admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
