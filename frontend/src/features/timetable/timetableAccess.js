import { ROLES } from "../../constants/roles";

export const canManageTimetable = (user) => user?.role === ROLES.ADMIN;

export const canViewTimetable = (user) =>
  [ROLES.ADMIN, ROLES.STAFF, ROLES.STUDENT].includes(user?.role);
