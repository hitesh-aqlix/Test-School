import { PERMISSIONS } from "../../constants/permissions";
import { ROLES } from "../../constants/roles";

const hasPermission = (user, permission) =>
  user?.role === ROLES.ADMIN ||
  (user?.permissions ?? []).includes(permission) ||
  (user?.permissions ?? []).includes("*");

export const canViewCommunication = (user) =>
  user?.role === ROLES.ADMIN ||
  user?.role === ROLES.STAFF ||
  user?.role === ROLES.STUDENT;

export const canCreateCommunication = (user) =>
  user?.role === ROLES.ADMIN ||
  (user?.role === ROLES.STAFF &&
    hasPermission(user, PERMISSIONS.COMMUNICATION_CREATE));

export const canManageCommunication = (user) =>
  user?.role === ROLES.ADMIN ||
  (user?.role === ROLES.STAFF &&
    hasPermission(user, PERMISSIONS.COMMUNICATION_MANAGE));
