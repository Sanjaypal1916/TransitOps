import { ROLES } from "./constants";

export function hasRole(userRole, allowedRoles) {
  if (!userRole || !allowedRoles?.length) return false;
  return allowedRoles.includes(userRole) || userRole === ROLES.ADMIN;
}

export function canManageVehicles(role) {
  return hasRole(role, [ROLES.ADMIN, ROLES.FLEET_MANAGER]);
}

export function canManageDrivers(role) {
  return hasRole(role, [ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.SAFETY_OFFICER]);
}

export function canManageTrips(role) {
  return hasRole(role, [ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.DISPATCHER]);
}

export function canManageMaintenance(role) {
  return hasRole(role, [ROLES.ADMIN, ROLES.FLEET_MANAGER]);
}

export function canManageFinances(role) {
  return hasRole(role, [ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.FINANCIAL_ANALYST]);
}

export function canViewReports(role) {
  return hasRole(role, [ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.FINANCIAL_ANALYST]);
}

export function canManageUsers(role) {
  return role === ROLES.ADMIN;
}
