import { PERMISSIONS } from "../../constants/permissions";
import { ROLES } from "../../constants/roles";

const hasPermission = (user, permission) =>
  user?.role === ROLES.ADMIN ||
  (user?.permissions ?? []).includes(permission) ||
  (user?.permissions ?? []).includes("*");

export const canViewStudents = (user) =>
  [ROLES.ADMIN, ROLES.STAFF].includes(user?.role);

export const canCreateStudents = (user) =>
  user?.role === ROLES.ADMIN ||
  (user?.role === ROLES.STAFF &&
    hasPermission(user, PERMISSIONS.STUDENTS_CREATE));

export const canEditStudents = (user) =>
  user?.role === ROLES.ADMIN ||
  (user?.role === ROLES.STAFF &&
    hasPermission(user, PERMISSIONS.STUDENTS_UPDATE));

export const canDeleteStudents = (user) =>
  user?.role === ROLES.ADMIN ||
  (user?.role === ROLES.STAFF &&
    hasPermission(user, PERMISSIONS.STUDENTS_DELETE));

export const canViewOwnStudentProfile = (user) => user?.role === ROLES.STUDENT;

