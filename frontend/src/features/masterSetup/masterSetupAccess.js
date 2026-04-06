import { ROLES } from "../../constants/roles";

export const canViewMasterSetup = (user) =>
  user?.role === ROLES.ADMIN || user?.role === ROLES.STAFF;

export const canManageMasterSetup = (user) => user?.role === ROLES.ADMIN;
