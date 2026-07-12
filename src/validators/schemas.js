import { z } from "zod";

export const vehicleSchema = z.object({
  registrationNo: z.string().min(1, "Registration number is required"),
  name: z.string().min(1, "Vehicle name is required"),
  type: z.string().min(1, "Vehicle type is required"),
  maxLoadCapacity: z.coerce.number().positive("Capacity must be positive"),
  odometer: z.coerce.number().min(0, "Odometer cannot be negative").default(0),
  acquisitionCost: z.coerce.number().min(0, "Cost cannot be negative"),
  status: z.enum(["AVAILABLE", "ON_TRIP", "IN_SHOP", "RETIRED"]).default("AVAILABLE"),
});

export const driverSchema = z.object({
  name: z.string().min(1, "Name is required"),
  licenseNumber: z.string().min(1, "License number is required"),
  licenseCategory: z.string().min(1, "License category is required"),
  licenseExpiry: z.coerce.date({ error: "Valid expiry date is required" }),
  contactNumber: z.string().min(1, "Contact number is required"),
  safetyScore: z.coerce.number().min(0).max(100).default(100),
  status: z.enum(["AVAILABLE", "ON_TRIP", "OFF_DUTY", "SUSPENDED"]).default("AVAILABLE"),
});

export const tripSchema = z.object({
  source: z.string().min(1, "Source is required"),
  destination: z.string().min(1, "Destination is required"),
  vehicleId: z.string().optional().nullable(),
  driverId: z.string().optional().nullable(),
  cargoWeight: z.coerce.number().min(0, "Cargo weight cannot be negative"),
  plannedDistance: z.coerce.number().positive("Distance must be positive"),
  revenue: z.coerce.number().min(0).default(0),
  status: z.enum(["DRAFT", "DISPATCHED", "COMPLETED", "CANCELLED"]).default("DRAFT"),
});

export const maintenanceSchema = z.object({
  vehicleId: z.string().min(1, "Vehicle is required"),
  maintenanceType: z.string().min(1, "Maintenance type is required"),
  description: z.string().optional(),
  startDate: z.coerce.date().optional(),
  estimatedCost: z.coerce.number().min(0, "Cost cannot be negative"),
});

export const fuelLogSchema = z.object({
  vehicleId: z.string().min(1, "Vehicle is required"),
  liters: z.coerce.number().positive("Liters must be positive"),
  cost: z.coerce.number().min(0, "Cost cannot be negative"),
  date: z.coerce.date().optional(),
});

export const expenseSchema = z.object({
  category: z.enum(["FUEL", "MAINTENANCE", "TOLL", "INSURANCE", "OTHER"]),
  description: z.string().optional(),
  amount: z.coerce.number().positive("Amount must be positive"),
  date: z.coerce.date().optional(),
  status: z.string().default("PAID"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const userSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
  role: z.enum(["ADMIN", "FLEET_MANAGER", "DISPATCHER", "SAFETY_OFFICER", "FINANCIAL_ANALYST"]),
});
