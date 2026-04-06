import { ROLES } from "../../constants/roles";

export const canViewAttendanceWorkspace = (user) =>
  user?.role === ROLES.ADMIN || user?.role === ROLES.STAFF;

export const canManageAttendance = (user) =>
  user?.role === ROLES.ADMIN || user?.role === ROLES.STAFF;

export const canViewOwnAttendance = (user) => user?.role === ROLES.STUDENT;
