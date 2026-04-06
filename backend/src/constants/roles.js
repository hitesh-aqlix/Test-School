const SCHOOL_ADMIN_VALUE = "admin";

export const ROLES = Object.freeze({
  SCHOOL_ADMIN: SCHOOL_ADMIN_VALUE,
  ADMIN: SCHOOL_ADMIN_VALUE,
  STAFF: "staff",
  STUDENT: "student",
});

export const ROLE_VALUES = [
  ROLES.SCHOOL_ADMIN,
  ROLES.STAFF,
  ROLES.STUDENT,
];

export const isSchoolAdminRole = (role) => role === ROLES.SCHOOL_ADMIN;
