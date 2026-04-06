import { body, param, query } from "express-validator";

import {
  TRANSPORT_ASSIGNMENT_STATUS_VALUES,
  TRANSPORT_FEE_BILLING_CYCLE_VALUES,
  TRANSPORT_STATUS_VALUES,
  TRANSPORT_VEHICLE_TYPE_VALUES,
} from "../constants/transport.js";

const stringBodyField = (field, label, { required = false, max = 200 } = {}) => {
  let validator = body(field).trim();

  if (required) {
    validator = validator.notEmpty().withMessage(`${label} is required.`);
  } else {
    validator = validator.optional({ nullable: true });
  }

  return validator
    .isString()
    .withMessage(`${label} must be a string.`)
    .isLength({ max })
    .withMessage(`${label} must be ${max} characters or fewer.`);
};

const stringQueryField = (field, label, { max = 200 } = {}) =>
  query(field)
    .optional()
    .isString()
    .withMessage(`${label} must be a string.`)
    .isLength({ max })
    .withMessage(`${label} must be ${max} characters or fewer.`);

const mongoIdParam = (field, label) =>
  param(field).isMongoId().withMessage(`${label} must be valid.`);

const optionalMongoBody = (field, label) =>
  body(field)
    .optional({ nullable: true })
    .custom((value) => !value || /^[0-9a-fA-F]{24}$/.test(value))
    .withMessage(`${label} must be valid.`);

const paginationValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be at least 1."),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50."),
];

export const transportLocationListValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  query("status")
    .optional()
    .isIn(TRANSPORT_STATUS_VALUES)
    .withMessage("Transport location status is invalid."),
  stringQueryField("city", "City", { max: 80 }),
  ...paginationValidation,
];

export const transportLocationBodyValidation = [
  stringBodyField("locationName", "Location name", { required: true, max: 120 }),
  stringBodyField("locationCode", "Location code", { max: 60 }),
  stringBodyField("pickupPoint", "Pickup point", { max: 120 }),
  stringBodyField("landmark", "Landmark", { max: 120 }),
  stringBodyField("area", "Area", { max: 120 }),
  stringBodyField("city", "City", { max: 80 }),
  stringBodyField("state", "State", { max: 80 }),
  stringBodyField("country", "Country", { max: 80 }),
  stringBodyField("pincode", "Pincode", { max: 20 }),
  body("distanceKm")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Distance must be zero or greater."),
  stringBodyField("notes", "Notes", { max: 500 }),
  body("status")
    .optional()
    .isIn(TRANSPORT_STATUS_VALUES)
    .withMessage("Transport location status is invalid."),
];

export const transportLocationIdValidation = [
  mongoIdParam("locationId", "Transport location id"),
];

export const transportLocationStatusValidation = [
  ...transportLocationIdValidation,
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(TRANSPORT_STATUS_VALUES)
    .withMessage("Transport location status is invalid."),
];

export const transportVehicleListValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  query("status")
    .optional()
    .isIn(TRANSPORT_STATUS_VALUES)
    .withMessage("Transport vehicle status is invalid."),
  query("vehicleType")
    .optional()
    .isIn(TRANSPORT_VEHICLE_TYPE_VALUES)
    .withMessage("Vehicle type is invalid."),
  ...paginationValidation,
];

export const transportVehicleBodyValidation = [
  stringBodyField("vehicleName", "Vehicle name", { required: true, max: 120 }),
  stringBodyField("registrationNumber", "Registration number", {
    required: true,
    max: 40,
  }),
  body("vehicleType")
    .optional()
    .isIn(TRANSPORT_VEHICLE_TYPE_VALUES)
    .withMessage("Vehicle type is invalid."),
  body("capacity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Capacity must be zero or greater."),
  stringBodyField("model", "Model", { max: 120 }),
  stringBodyField("color", "Color", { max: 40 }),
  body("gpsEnabled")
    .optional()
    .isBoolean()
    .withMessage("GPS enabled must be boolean."),
  stringBodyField("attendantName", "Attendant name", { max: 120 }),
  stringBodyField("attendantPhone", "Attendant phone", { max: 30 }),
  body("insuranceExpiry")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Insurance expiry must be a valid date."),
  body("permitExpiry")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Permit expiry must be a valid date."),
  body("fitnessExpiry")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Fitness expiry must be a valid date."),
  stringBodyField("notes", "Notes", { max: 500 }),
  body("status")
    .optional()
    .isIn(TRANSPORT_STATUS_VALUES)
    .withMessage("Transport vehicle status is invalid."),
];

export const transportVehicleIdValidation = [
  mongoIdParam("vehicleId", "Transport vehicle id"),
];

export const transportVehicleStatusValidation = [
  ...transportVehicleIdValidation,
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(TRANSPORT_STATUS_VALUES)
    .withMessage("Transport vehicle status is invalid."),
];

export const transportDriverListValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  query("status")
    .optional()
    .isIn(TRANSPORT_STATUS_VALUES)
    .withMessage("Transport driver status is invalid."),
  ...paginationValidation,
];

export const transportDriverBodyValidation = [
  stringBodyField("fullName", "Driver name", { required: true, max: 120 }),
  stringBodyField("phoneNumber", "Phone number", { required: true, max: 30 }),
  stringBodyField("alternatePhoneNumber", "Alternate phone number", { max: 30 }),
  stringBodyField("email", "Email", { max: 120 }),
  stringBodyField("licenseNumber", "License number", {
    required: true,
    max: 60,
  }),
  body("licenseExpiry")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("License expiry must be a valid date."),
  body("experienceYears")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Experience years must be zero or greater."),
  stringBodyField("address", "Address", { max: 300 }),
  stringBodyField("emergencyContactName", "Emergency contact name", { max: 120 }),
  stringBodyField("emergencyContactPhone", "Emergency contact phone", { max: 30 }),
  stringBodyField("notes", "Notes", { max: 500 }),
  body("status")
    .optional()
    .isIn(TRANSPORT_STATUS_VALUES)
    .withMessage("Transport driver status is invalid."),
];

export const transportDriverIdValidation = [
  mongoIdParam("driverId", "Transport driver id"),
];

export const transportDriverStatusValidation = [
  ...transportDriverIdValidation,
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(TRANSPORT_STATUS_VALUES)
    .withMessage("Transport driver status is invalid."),
];

export const transportRouteListValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  query("status")
    .optional()
    .isIn(TRANSPORT_STATUS_VALUES)
    .withMessage("Transport route status is invalid."),
  stringQueryField("academicYear", "Academic year", { max: 80 }),
  ...paginationValidation,
];

export const transportRouteBodyValidation = [
  stringBodyField("routeName", "Route name", { required: true, max: 120 }),
  stringBodyField("routeCode", "Route code", { max: 60 }),
  stringBodyField("academicYear", "Academic year", { max: 80 }),
  optionalMongoBody("startLocationId", "Start location id"),
  optionalMongoBody("endLocationId", "End location id"),
  optionalMongoBody("assignedVehicleId", "Assigned vehicle id"),
  optionalMongoBody("assignedDriverId", "Assigned driver id"),
  body("stops")
    .optional()
    .isArray()
    .withMessage("Route stops must be an array."),
  optionalMongoBody("stops.*.locationId", "Route stop location id"),
  stringBodyField("stops.*.locationName", "Route stop location name", { max: 120 }),
  stringBodyField("stops.*.pickupPoint", "Route stop pickup point", { max: 120 }),
  stringBodyField("stops.*.landmark", "Route stop landmark", { max: 120 }),
  stringBodyField("stops.*.pickupTime", "Route stop pickup time", { max: 20 }),
  stringBodyField("stops.*.dropTime", "Route stop drop time", { max: 20 }),
  body("stops.*.stopFeeAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Route stop fee must be zero or greater."),
  body("stops.*.order")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Route stop order must be zero or greater."),
  stringBodyField("stops.*.notes", "Route stop notes", { max: 300 }),
  body("distanceKm")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Distance must be zero or greater."),
  body("estimatedDurationMinutes")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Estimated duration must be zero or greater."),
  stringBodyField("transportFee.feeTypeName", "Transport fee type name", { max: 120 }),
  stringBodyField("transportFee.feeTypeCode", "Transport fee type code", { max: 60 }),
  body("transportFee.amount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Transport fee amount must be zero or greater."),
  body("transportFee.billingCycle")
    .optional()
    .isIn(TRANSPORT_FEE_BILLING_CYCLE_VALUES)
    .withMessage("Transport fee billing cycle is invalid."),
  stringBodyField("transportFee.notes", "Transport fee notes", { max: 300 }),
  stringBodyField("notes", "Notes", { max: 500 }),
  body("status")
    .optional()
    .isIn(TRANSPORT_STATUS_VALUES)
    .withMessage("Transport route status is invalid."),
];

export const transportRouteIdValidation = [
  mongoIdParam("routeId", "Transport route id"),
];

export const transportRouteStatusValidation = [
  ...transportRouteIdValidation,
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(TRANSPORT_STATUS_VALUES)
    .withMessage("Transport route status is invalid."),
];

export const routeStudentsValidation = [
  ...transportRouteIdValidation,
  stringQueryField("search", "Search", { max: 120 }),
  query("status")
    .optional()
    .isIn(TRANSPORT_ASSIGNMENT_STATUS_VALUES)
    .withMessage("Assignment status is invalid."),
  stringQueryField("className", "Class name", { max: 80 }),
  stringQueryField("section", "Section", { max: 40 }),
  stringQueryField("academicYear", "Academic year", { max: 80 }),
  ...paginationValidation,
];

export const transportAssignmentListValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  query("status")
    .optional()
    .isIn(TRANSPORT_ASSIGNMENT_STATUS_VALUES)
    .withMessage("Assignment status is invalid."),
  query("routeId")
    .optional()
    .isMongoId()
    .withMessage("Route id must be valid."),
  query("studentId")
    .optional()
    .isMongoId()
    .withMessage("Student id must be valid."),
  stringQueryField("className", "Class name", { max: 80 }),
  stringQueryField("section", "Section", { max: 40 }),
  stringQueryField("academicYear", "Academic year", { max: 80 }),
  ...paginationValidation,
];

export const transportAssignmentBodyValidation = [
  body("studentId")
    .notEmpty()
    .withMessage("Student id is required.")
    .isMongoId()
    .withMessage("Student id must be valid."),
  body("routeId")
    .notEmpty()
    .withMessage("Route id is required.")
    .isMongoId()
    .withMessage("Route id must be valid."),
  optionalMongoBody("pickupLocationId", "Pickup location id"),
  optionalMongoBody("dropLocationId", "Drop location id"),
  stringBodyField("academicYear", "Academic year", { max: 80 }),
  body("assignedOn")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Assigned date must be valid."),
  body("effectiveFrom")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Effective from date must be valid."),
  body("effectiveTo")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Effective to date must be valid."),
  stringBodyField("pickupLocationName", "Pickup location name", { max: 120 }),
  stringBodyField("dropLocationName", "Drop location name", { max: 120 }),
  stringBodyField("transportFee.feeTypeName", "Transport fee type name", { max: 120 }),
  stringBodyField("transportFee.feeTypeCode", "Transport fee type code", { max: 60 }),
  body("transportFee.amount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Transport fee amount must be zero or greater."),
  body("transportFee.billingCycle")
    .optional()
    .isIn(TRANSPORT_FEE_BILLING_CYCLE_VALUES)
    .withMessage("Transport fee billing cycle is invalid."),
  stringBodyField("transportFee.linkedFeeReference", "Linked fee reference", { max: 120 }),
  stringBodyField("notes", "Notes", { max: 500 }),
  body("status")
    .optional()
    .isIn(TRANSPORT_ASSIGNMENT_STATUS_VALUES)
    .withMessage("Assignment status is invalid."),
];

export const transportAssignmentIdValidation = [
  mongoIdParam("assignmentId", "Transport assignment id"),
];

export const transportAssignmentStatusValidation = [
  ...transportAssignmentIdValidation,
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(TRANSPORT_ASSIGNMENT_STATUS_VALUES)
    .withMessage("Assignment status is invalid."),
];
