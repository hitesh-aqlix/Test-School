import { PERMISSIONS } from "../../constants/permissions";
import { ROLES } from "../../constants/roles";

const hasPermission = (user, permission) =>
  user?.role === ROLES.ADMIN ||
  (user?.permissions ?? []).includes(permission) ||
  (user?.permissions ?? []).includes("*");

export const canViewTransport = (user) =>
  user?.role === ROLES.ADMIN ||
  user?.role === ROLES.STUDENT ||
  (user?.role === ROLES.STAFF && hasPermission(user, PERMISSIONS.TRANSPORT_READ));

export const canManageTransport = (user) =>
  user?.role === ROLES.ADMIN ||
  (user?.role === ROLES.STAFF &&
    hasPermission(user, PERMISSIONS.TRANSPORT_MANAGE));

export const canAssignTransport = (user) =>
  user?.role === ROLES.ADMIN ||
  (user?.role === ROLES.STAFF &&
    hasPermission(user, PERMISSIONS.TRANSPORT_ASSIGN));
