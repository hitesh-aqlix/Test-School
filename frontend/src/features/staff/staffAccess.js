import { ROLES } from "../../constants/roles";

export const canManageStaff = (user) => user?.role === ROLES.ADMIN;

export const canViewOwnStaffProfile = (user) => user?.role === ROLES.STAFF;
