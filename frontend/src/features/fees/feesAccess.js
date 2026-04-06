import { PERMISSIONS } from "../../constants/permissions";
import { ROLES } from "../../constants/roles";

const hasPermission = (user, permission) =>
  user?.role === ROLES.ADMIN ||
  (user?.permissions ?? []).includes(permission) ||
  (user?.permissions ?? []).includes("*");

export const canViewFees = (user) =>
  user?.role === ROLES.ADMIN ||
  user?.role === ROLES.STUDENT ||
  (user?.role === ROLES.STAFF && hasPermission(user, PERMISSIONS.FEES_READ));

export const canManageFeeStructures = (user) =>
  user?.role === ROLES.ADMIN ||
  (user?.role === ROLES.STAFF &&
    hasPermission(user, PERMISSIONS.FEES_STRUCTURE_MANAGE));

export const canAssignFees = (user) =>
  user?.role === ROLES.ADMIN ||
  (user?.role === ROLES.STAFF && hasPermission(user, PERMISSIONS.FEES_ASSIGN));

export const canCollectFees = (user) =>
  user?.role === ROLES.ADMIN ||
  (user?.role === ROLES.STAFF && hasPermission(user, PERMISSIONS.FEES_COLLECT));
