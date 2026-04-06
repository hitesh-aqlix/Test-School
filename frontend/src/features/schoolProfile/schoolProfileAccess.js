import { isSchoolAdminRole, ROLES } from "../../constants/roles";

export const canManageSchoolProfile = (user) =>
  isSchoolAdminRole(user?.role);

export const canViewSchoolProfile = (user) =>
  [ROLES.ADMIN, ROLES.STAFF].includes(user?.role);
