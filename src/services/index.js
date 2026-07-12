import { prisma } from "@/lib/prisma";
import { formatMonthYear } from "@/lib/format";
import { validateTripAssignment, updateTripStatuses } from "./tripRules";

export async function getVehicles({ search, status, type, page = 1, limit = 10 }) {
  const where = {};
  if (search) {
    where.OR = [
      { registrationNo: { contains: search, mode: "insensitive" } },
      { name: { contains: search, mode: "insensitive" } },
    ];
  }
  if (status) where.status = status;
  if (type) where.type = type;

  const [data, total] = await Promise.all([
    prisma.vehicle.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.vehicle.count({ where }),
  ]);

  return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function getVehicleById(id) {
  return prisma.vehicle.findUnique({ where: { id } });
}

export async function createVehicle(data) {
  return prisma.vehicle.create({ data });
}

export async function updateVehicle(id, data) {
  return prisma.vehicle.update({ where: { id }, data });
}

export async function deleteVehicle(id) {
  return prisma.vehicle.delete({ where: { id } });
}

export async function getDrivers({ search, status, page = 1, limit = 10 }) {
  const where = {};
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { licenseNumber: { contains: search, mode: "insensitive" } },
    ];
  }
  if (status) where.status = status;

  const [data, total] = await Promise.all([
    prisma.driver.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.driver.count({ where }),
  ]);

  return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function getDriverById(id) {
  return prisma.driver.findUnique({ where: { id } });
}

export async function createDriver(data) {
  return prisma.driver.create({ data });
}

export async function updateDriver(id, data) {
  return prisma.driver.update({ where: { id }, data });
}

export async function deleteDriver(id) {
  return prisma.driver.delete({ where: { id } });
}

export async function getTrips({ search, status, page = 1, limit = 10 }) {
  const where = {};
  if (search) {
    where.OR = [
      { source: { contains: search, mode: "insensitive" } },
      { destination: { contains: search, mode: "insensitive" } },
    ];
  }
  if (status) where.status = status;

  const [data, total] = await Promise.all([
    prisma.trip.findMany({
      where,
      include: { vehicle: true, driver: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.trip.count({ where }),
  ]);

  return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function getTripById(id) {
  return prisma.trip.findUnique({
    where: { id },
    include: { vehicle: true, driver: true },
  });
}

export async function createTrip(data) {
  if (data.status === "DISPATCHED") {
    const errors = await validateTripAssignment({
      vehicleId: data.vehicleId,
      driverId: data.driverId,
      cargoWeight: data.cargoWeight,
    });
    if (errors.length) throw new Error(errors.join(". "));
  }

  const trip = await prisma.trip.create({
    data,
    include: { vehicle: true, driver: true },
  });

  if (data.status === "DISPATCHED") {
    return updateTripStatuses(trip.id, "DISPATCHED");
  }

  return trip;
}

export async function updateTrip(id, data) {
  const existing = await prisma.trip.findUnique({ where: { id } });
  if (!existing) throw new Error("Trip not found");

  if (data.status === "DISPATCHED" || (data.vehicleId || data.driverId)) {
    const errors = await validateTripAssignment({
      vehicleId: data.vehicleId ?? existing.vehicleId,
      driverId: data.driverId ?? existing.driverId,
      cargoWeight: data.cargoWeight ?? existing.cargoWeight,
      excludeTripId: id,
    });
    if (errors.length && (data.status === "DISPATCHED" || existing.status === "DISPATCHED")) {
      throw new Error(errors.join(". "));
    }
  }

  if (data.status && data.status !== existing.status) {
    return updateTripStatuses(id, data.status);
  }

  return prisma.trip.update({
    where: { id },
    data,
    include: { vehicle: true, driver: true },
  });
}

export async function deleteTrip(id) {
  return prisma.trip.delete({ where: { id } });
}

export async function getMaintenanceLogs({ status, page = 1, limit = 10 }) {
  const where = {};
  if (status) where.status = status;

  const [data, total] = await Promise.all([
    prisma.maintenanceLog.findMany({
      where,
      include: { vehicle: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.maintenanceLog.count({ where }),
  ]);

  return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function createMaintenanceLog(data) {
  return prisma.$transaction(async (tx) => {
    const log = await tx.maintenanceLog.create({
      data,
      include: { vehicle: true },
    });

    const vehicle = await tx.vehicle.findUnique({ where: { id: data.vehicleId } });
    if (vehicle && vehicle.status !== "RETIRED") {
      await tx.vehicle.update({
        where: { id: data.vehicleId },
        data: { status: "IN_SHOP" },
      });
    }

    return log;
  });
}

export async function closeMaintenanceLog(id, actualCost) {
  return prisma.$transaction(async (tx) => {
    const log = await tx.maintenanceLog.update({
      where: { id },
      data: {
        status: "COMPLETED",
        endDate: new Date(),
        actualCost: actualCost ?? undefined,
      },
      include: { vehicle: true },
    });

    const vehicle = await tx.vehicle.findUnique({ where: { id: log.vehicleId } });
    if (vehicle && vehicle.status !== "RETIRED") {
      const activeTrip = await tx.trip.findFirst({
        where: { vehicleId: log.vehicleId, status: "DISPATCHED" },
      });
      await tx.vehicle.update({
        where: { id: log.vehicleId },
        data: { status: activeTrip ? "ON_TRIP" : "AVAILABLE" },
      });
    }

    return log;
  });
}

export async function getFuelLogs({ page = 1, limit = 10 }) {
  const [data, total] = await Promise.all([
    prisma.fuelLog.findMany({
      include: { vehicle: true },
      orderBy: { date: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.fuelLog.count(),
  ]);

  return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function createFuelLog(data) {
  return prisma.fuelLog.create({
    data,
    include: { vehicle: true },
  });
}

export async function getExpenses({ category, page = 1, limit = 10 }) {
  const where = {};
  if (category) where.category = category;

  const [data, total] = await Promise.all([
    prisma.expense.findMany({
      where,
      orderBy: { date: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.expense.count({ where }),
  ]);

  const totalCost = await prisma.expense.aggregate({ _sum: { amount: true } });

  return {
    data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    totalOperationalCost: totalCost._sum.amount || 0,
  };
}

export async function createExpense(data) {
  return prisma.expense.create({ data });
}

export async function getDashboardStats() {
  const [
    totalVehicles,
    availableVehicles,
    vehiclesInShop,
    activeTrips,
    pendingTrips,
    driversOnDuty,
    monthlyExpenses,
    recentTrips,
    vehicleStatusCounts,
    fuelLogs,
    expenses,
  ] = await Promise.all([
    prisma.vehicle.count({ where: { status: { not: "RETIRED" } } }),
    prisma.vehicle.count({ where: { status: "AVAILABLE" } }),
    prisma.vehicle.count({ where: { status: "IN_SHOP" } }),
    prisma.trip.count({ where: { status: "DISPATCHED" } }),
    prisma.trip.count({ where: { status: "DRAFT" } }),
    prisma.driver.count({ where: { status: { in: ["AVAILABLE", "ON_TRIP"] } } }),
    prisma.expense.aggregate({
      _sum: { amount: true },
      where: {
        date: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    }),
    prisma.trip.findMany({
      take: 8,
      orderBy: { updatedAt: "desc" },
      include: { vehicle: true, driver: true },
    }),
    prisma.vehicle.groupBy({ by: ["status"], _count: { status: true } }),
    prisma.fuelLog.findMany({
      orderBy: { date: "asc" },
      take: 12,
      include: { vehicle: true },
    }),
    prisma.expense.findMany({ orderBy: { date: "asc" }, take: 12 }),
  ]);

  const fleetUtilization =
    totalVehicles > 0
      ? Math.round(((totalVehicles - availableVehicles) / totalVehicles) * 100)
      : 0;

  return {
    kpis: {
      activeVehicles: totalVehicles - availableVehicles - vehiclesInShop,
      availableVehicles,
      vehiclesInShop,
      activeTrips,
      pendingTrips,
      driversOnDuty,
      fleetUtilization,
      monthlyExpenses: monthlyExpenses._sum.amount || 0,
    },
    recentActivity: recentTrips,
    vehicleStatusCounts,
    fuelLogs,
    expenses,
  };
}

export async function getReportStats() {
  const [vehicles, fuelLogs, expenses, completedTrips] = await Promise.all([
    prisma.vehicle.findMany({
      where: { status: { not: "RETIRED" } },
      select: { status: true, acquisitionCost: true },
    }),
    prisma.fuelLog.findMany({ select: { liters: true } }),
    prisma.expense.findMany({ select: { category: true, amount: true, date: true } }),
    prisma.trip.findMany({
      where: { status: "COMPLETED" },
      select: { plannedDistance: true, revenue: true },
    }),
  ]);

  const totalDistance = completedTrips.reduce((sum, t) => sum + t.plannedDistance, 0);
  const totalFuel = fuelLogs.reduce((sum, f) => sum + f.liters, 0);
  const fuelEfficiency = totalFuel > 0 ? Math.round((totalDistance / totalFuel) * 10) / 10 : 0;

  const activeCount = vehicles.filter((v) => v.status !== "RETIRED").length;
  const utilized = vehicles.filter((v) => v.status === "ON_TRIP" || v.status === "IN_SHOP").length;
  const fleetUtilization = activeCount > 0 ? Math.round((utilized / activeCount) * 100) : 0;

  const operationalCost = expenses.reduce((sum, e) => sum + e.amount, 0);

  const totalRevenue = completedTrips.reduce((sum, t) => sum + t.revenue, 0);
  const totalAcquisition = vehicles.reduce((sum, v) => sum + v.acquisitionCost, 0);
  const vehicleROI =
    totalAcquisition > 0
      ? Math.round(((totalRevenue - operationalCost) / totalAcquisition) * 100)
      : 0;

  const expensesByCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  const monthlyExpenses = expenses.reduce((acc, e) => {
    const month = formatMonthYear(e.date);
    acc[month] = (acc[month] || 0) + e.amount;
    return acc;
  }, {});

  const tripsByMonth = await prisma.trip.groupBy({
    by: ["status"],
    _count: { status: true },
  });

  return {
    fuelEfficiency,
    fleetUtilization,
    operationalCost,
    vehicleROI,
    expensesByCategory,
    monthlyExpenses,
    tripsByMonth,
    totalRevenue,
    totalDistance,
    totalFuel,
  };
}

export async function getUsers() {
  return prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function createUser(data) {
  return prisma.user.create({
    data,
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
}

export async function updateUser(id, data) {
  return prisma.user.update({
    where: { id },
    data,
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
}

export async function getExpiringDrivers(days = 30) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);

  return prisma.driver.findMany({
    where: {
      licenseExpiry: { lte: futureDate, gte: new Date() },
      status: { not: "SUSPENDED" },
    },
    orderBy: { licenseExpiry: "asc" },
  });
}
