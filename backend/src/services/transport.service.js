import { PERMISSIONS } from "../constants/permissions.js";
import { ROLES } from "../constants/roles.js";

export * from "./transportAssignment.service.js";
export * from "./transportFleet.service.js";
export * from "./transportLocation.service.js";
export * from "./transportRoute.service.js";

export const canAccessTransportRead = (user) =>
  user.role === ROLES.ADMIN ||
  (user.role === ROLES.STAFF &&
    (user.permissions ?? []).includes(PERMISSIONS.TRANSPORT_READ));
