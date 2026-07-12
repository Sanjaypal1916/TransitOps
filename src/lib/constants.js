export const ROLES = {
  ADMIN: "ADMIN",
  FLEET_MANAGER: "FLEET_MANAGER",
  DISPATCHER: "DISPATCHER",
  SAFETY_OFFICER: "SAFETY_OFFICER",
  FINANCIAL_ANALYST: "FINANCIAL_ANALYST",
};

export const ROLE_LABELS = {
  ADMIN: "Admin",
  FLEET_MANAGER: "Fleet Manager",
  DISPATCHER: "Dispatcher",
  SAFETY_OFFICER: "Safety Officer",
  FINANCIAL_ANALYST: "Financial Analyst",
};

export const VEHICLE_STATUS = {
  AVAILABLE: "AVAILABLE",
  ON_TRIP: "ON_TRIP",
  IN_SHOP: "IN_SHOP",
  RETIRED: "RETIRED",
};

export const VEHICLE_STATUS_LABELS = {
  AVAILABLE: "Available",
  ON_TRIP: "On Trip",
  IN_SHOP: "In Shop",
  RETIRED: "Retired",
};

export const DRIVER_STATUS = {
  AVAILABLE: "AVAILABLE",
  ON_TRIP: "ON_TRIP",
  OFF_DUTY: "OFF_DUTY",
  SUSPENDED: "SUSPENDED",
};

export const DRIVER_STATUS_LABELS = {
  AVAILABLE: "Available",
  ON_TRIP: "On Trip",
  OFF_DUTY: "Off Duty",
  SUSPENDED: "Suspended",
};

export const TRIP_STATUS = {
  DRAFT: "DRAFT",
  DISPATCHED: "DISPATCHED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

export const TRIP_STATUS_LABELS = {
  DRAFT: "Draft",
  DISPATCHED: "Dispatched",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const EXPENSE_CATEGORIES = {
  FUEL: "FUEL",
  MAINTENANCE: "MAINTENANCE",
  TOLL: "TOLL",
  INSURANCE: "INSURANCE",
  OTHER: "OTHER",
};

export const EXPENSE_CATEGORY_LABELS = {
  FUEL: "Fuel",
  MAINTENANCE: "Maintenance",
  TOLL: "Toll",
  INSURANCE: "Insurance",
  OTHER: "Other",
};

export const NAV_ITEMS = [
  { title: "Dashboard", href: "/dashboard", icon: "LayoutDashboard", roles: Object.values(ROLES) },
  { title: "Fleet", href: "/vehicles", icon: "Truck", roles: [ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.DISPATCHER] },
  { title: "Drivers", href: "/drivers", icon: "Users", roles: [ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.SAFETY_OFFICER, ROLES.DISPATCHER] },
  { title: "Trips", href: "/trips", icon: "Route", roles: [ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.DISPATCHER] },
  { title: "Maintenance", href: "/maintenance", icon: "Wrench", roles: [ROLES.ADMIN, ROLES.FLEET_MANAGER] },
  { title: "Fuel & Expenses", href: "/fuel-expenses", icon: "Fuel", roles: [ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.FINANCIAL_ANALYST] },
  { title: "Analytics", href: "/reports", icon: "BarChart3", roles: [ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.FINANCIAL_ANALYST] },
  { title: "Settings", href: "/settings", icon: "Settings", roles: [ROLES.ADMIN] },
];
