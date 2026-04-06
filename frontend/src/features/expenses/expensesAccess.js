import { PERMISSIONS } from "../../constants/permissions";
import { ROLES } from "../../constants/roles";

const hasPermission = (user, permission) =>
  user?.role === ROLES.ADMIN ||
  (user?.permissions ?? []).includes(permission) ||
  (user?.permissions ?? []).includes("*");

export const canViewExpenses = (user) =>
  user?.role === ROLES.ADMIN ||
  (user?.role === ROLES.STAFF && hasPermission(user, PERMISSIONS.EXPENSES_READ));

export const canManageExpenses = (user) =>
  user?.role === ROLES.ADMIN ||
  (user?.role === ROLES.STAFF &&
    hasPermission(user, PERMISSIONS.EXPENSES_MANAGE));
