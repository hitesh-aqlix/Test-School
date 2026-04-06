import { getAcademicDefinition } from "../../constants/academics/academicsDefinitions";
import { ROLES } from "../../constants/roles";

export const canViewAcademics = (user) =>
  [ROLES.ADMIN, ROLES.STAFF, ROLES.STUDENT].includes(user?.role);

export const canViewAcademicEntity = (user, entityKey) => {
  if (!user) {
    return false;
  }

  if (user.role === ROLES.ADMIN || user.role === ROLES.STAFF) {
    return true;
  }

  return Boolean(getAcademicDefinition(entityKey)?.studentVisible);
};

export const canManageAcademicEntity = (user, entityKey) => {
  if (!user) {
    return false;
  }

  if (user.role === ROLES.ADMIN) {
    return true;
  }

  if (user.role === ROLES.STAFF) {
    return Boolean(getAcademicDefinition(entityKey)?.staffCanManage);
  }

  return false;
};

