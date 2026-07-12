import { Badge } from "@/components/ui/badge";
import {
  VEHICLE_STATUS_LABELS,
  DRIVER_STATUS_LABELS,
  TRIP_STATUS_LABELS,
} from "@/lib/constants";

const vehicleVariants = {
  AVAILABLE: "default",
  ON_TRIP: "secondary",
  IN_SHOP: "outline",
  RETIRED: "destructive",
};

const driverVariants = {
  AVAILABLE: "default",
  ON_TRIP: "secondary",
  OFF_DUTY: "outline",
  SUSPENDED: "destructive",
};

const tripVariants = {
  DRAFT: "outline",
  DISPATCHED: "secondary",
  COMPLETED: "default",
  CANCELLED: "destructive",
};

export function VehicleStatusBadge({ status }) {
  return (
    <Badge variant={vehicleVariants[status] || "outline"}>
      {VEHICLE_STATUS_LABELS[status] || status}
    </Badge>
  );
}

export function DriverStatusBadge({ status }) {
  return (
    <Badge variant={driverVariants[status] || "outline"}>
      {DRIVER_STATUS_LABELS[status] || status}
    </Badge>
  );
}

export function TripStatusBadge({ status }) {
  return (
    <Badge variant={tripVariants[status] || "outline"}>
      {TRIP_STATUS_LABELS[status] || status}
    </Badge>
  );
}
