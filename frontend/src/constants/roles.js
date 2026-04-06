const SCHOOL_ADMIN_VALUE = "admin";

export const ROLES = Object.freeze({
  SCHOOL_ADMIN: SCHOOL_ADMIN_VALUE,
  ADMIN: SCHOOL_ADMIN_VALUE,
  STAFF: "staff",
  STUDENT: "student",
});

export const isSchoolAdminRole = (role) => role === ROLES.SCHOOL_ADMIN;
