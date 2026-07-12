import { prisma } from "@/lib/prisma";

export async function validateTripAssignment({ vehicleId, driverId, cargoWeight, excludeTripId }) {
  const errors = [];

  if (vehicleId) {
    const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle) {
      errors.push("Vehicle not found");
    } else {
      if (vehicle.status === "RETIRED") {
        errors.push("Retired vehicles cannot be assigned");
      }
      if (vehicle.status === "IN_SHOP") {
        errors.push("Vehicles in shop cannot be assigned");
      }
      if (vehicle.status === "ON_TRIP") {
        const activeTrip = await prisma.trip.findFirst({
          where: {
            vehicleId,
            status: "DISPATCHED",
            ...(excludeTripId ? { id: { not: excludeTripId } } : {}),
          },
        });
        if (activeTrip) {
          errors.push("Vehicle is already on a trip");
        }
      }
      if (cargoWeight && cargoWeight > vehicle.maxLoadCapacity) {
        errors.push(
          `Cargo weight (${cargoWeight}t) exceeds vehicle capacity (${vehicle.maxLoadCapacity}t)`
        );
      }
    }
  }

  if (driverId) {
    const driver = await prisma.driver.findUnique({ where: { id: driverId } });
    if (!driver) {
      errors.push("Driver not found");
    } else {
      if (driver.status === "SUSPENDED") {
        errors.push("Suspended drivers cannot be assigned");
      }
      if (new Date(driver.licenseExpiry) < new Date()) {
        errors.push("Driver license has expired");
      }
      if (driver.status === "ON_TRIP") {
        const activeTrip = await prisma.trip.findFirst({
          where: {
            driverId,
            status: "DISPATCHED",
            ...(excludeTripId ? { id: { not: excludeTripId } } : {}),
          },
        });
        if (activeTrip) {
          errors.push("Driver is already on a trip");
        }
      }
    }
  }

  return errors;
}

export async function updateTripStatuses(tripId, newStatus) {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: { vehicle: true, driver: true },
  });

  if (!trip) throw new Error("Trip not found");

  return prisma.$transaction(async (tx) => {
    const updatedTrip = await tx.trip.update({
      where: { id: tripId },
      data: {
        status: newStatus,
        dispatchedAt: newStatus === "DISPATCHED" ? new Date() : trip.dispatchedAt,
        completedAt: newStatus === "COMPLETED" ? new Date() : trip.completedAt,
      },
      include: { vehicle: true, driver: true },
    });

    if (newStatus === "DISPATCHED" && trip.vehicleId && trip.driverId) {
      await tx.vehicle.update({
        where: { id: trip.vehicleId },
        data: { status: "ON_TRIP" },
      });
      await tx.driver.update({
        where: { id: trip.driverId },
        data: { status: "ON_TRIP" },
      });
    }

    if ((newStatus === "COMPLETED" || newStatus === "CANCELLED") && trip.status === "DISPATCHED") {
      if (trip.vehicleId) {
        const vehicle = await tx.vehicle.findUnique({ where: { id: trip.vehicleId } });
        if (vehicle && vehicle.status !== "RETIRED") {
          const activeMaintenance = await tx.maintenanceLog.findFirst({
            where: { vehicleId: trip.vehicleId, status: "IN_PROGRESS" },
          });
          await tx.vehicle.update({
            where: { id: trip.vehicleId },
            data: { status: activeMaintenance ? "IN_SHOP" : "AVAILABLE" },
          });
        }
      }
      if (trip.driverId) {
        await tx.driver.update({
          where: { id: trip.driverId },
          data: { status: "AVAILABLE" },
        });
      }
    }

    return updatedTrip;
  });
}
