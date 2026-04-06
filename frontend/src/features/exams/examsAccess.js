import { PERMISSIONS } from "../../constants/permissions";
import { ROLES } from "../../constants/roles";

const hasPermission = (user, permission) =>
  user?.role === ROLES.ADMIN ||
  (user?.permissions ?? []).includes(permission) ||
  (user?.permissions ?? []).includes("*");

export const canViewExams = (user) =>
  user?.role === ROLES.ADMIN ||
  user?.role === ROLES.STUDENT ||
  (user?.role === ROLES.STAFF && hasPermission(user, PERMISSIONS.EXAMS_READ));

export const canManageExamSchedules = (user) => user?.role === ROLES.ADMIN;

export const canEnterExamMarks = (user) =>
  user?.role === ROLES.ADMIN ||
  (user?.role === ROLES.STAFF &&
    hasPermission(user, PERMISSIONS.EXAMS_MARKS_ENTRY));

export const canViewExamResults = (user) =>
  user?.role === ROLES.ADMIN ||
  user?.role === ROLES.STUDENT ||
  (user?.role === ROLES.STAFF && hasPermission(user, PERMISSIONS.EXAMS_READ));
