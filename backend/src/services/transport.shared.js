import mongoose from "mongoose";

import StudentTransportAssignment from "../models/StudentTransportAssignment.js";
import Student from "../models/Student.js";
import TransportDriver from "../models/TransportDriver.js";
import TransportLocation from "../models/TransportLocation.js";
import TransportRoute from "../models/TransportRoute.js";
import TransportVehicle from "../models/TransportVehicle.js";
import ApiError from "../utils/apiError.js";

export const MAX_PAGE_SIZE = 50;

export const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const normalizeString = (value, { fallback = "" } = {}) =>
  typeof value === "string" ? value.trim() : fallback;

export const normalizeDate = (value) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const normalizeNumber = (value, fallback = 0) => {
  if (value === "" || value === null || value === undefined) {
    return fallback;
  }

  const numericValue = Number(value);
  return Number.isNaN(numericValue) ? fallback : numericValue;
};

export const parseListOptions = (query = {}) => {
  const page = Math.max(Number(query.page ?? 1) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit ?? 10) || 10, 1),
    MAX_PAGE_SIZE,
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

export const buildMeta = ({ page, limit, total, filters }) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit) || 1,
  filters,
});

export const buildSearchQuery = (filters, fields = []) => {
  if (!filters.search) {
    return null;
  }

  const regex = new RegExp(escapeRegex(filters.search), "i");
  return fields.map((field) => ({
    [field]: regex,
  }));
};

export const resolveSelfStudentQuery = (user) => {
  const conditions = [
    ...(mongoose.Types.ObjectId.isValid(user.id)
      ? [{ user: new mongoose.Types.ObjectId(user.id) }]
      : []),
    ...(user.email
      ? [
          { "portalAccess.email": user.email.toLowerCase() },
          { "contactInfo.email": user.email.toLowerCase() },
        ]
      : []),
    ...(user.profile?.admissionNumber
      ? [{ "academicInfo.admissionNumber": user.profile.admissionNumber }]
      : []),
  ];

  if (conditions.length === 0) {
    return {
      schoolId: user.schoolId,
      _id: null,
    };
  }

  return {
    schoolId: user.schoolId,
    $or: conditions,
  };
};

export const findLocationOrThrow = async ({ locationId, schoolId }) => {
  const record = await TransportLocation.findOne({
    _id: locationId,
    schoolId,
  }).lean();

  if (!record) {
    throw new ApiError(404, "Transport location not found.");
  }

  return record;
};

export const findVehicleOrThrow = async ({ vehicleId, schoolId }) => {
  const record = await TransportVehicle.findOne({
    _id: vehicleId,
    schoolId,
  }).lean();

  if (!record) {
    throw new ApiError(404, "Transport vehicle not found.");
  }

  return record;
};

export const findDriverOrThrow = async ({ driverId, schoolId }) => {
  const record = await TransportDriver.findOne({
    _id: driverId,
    schoolId,
  }).lean();

  if (!record) {
    throw new ApiError(404, "Transport driver not found.");
  }

  return record;
};

export const findRouteOrThrow = async ({ routeId, schoolId }) => {
  const record = await TransportRoute.findOne({
    _id: routeId,
    schoolId,
  }).lean();

  if (!record) {
    throw new ApiError(404, "Transport route not found.");
  }

  return record;
};

export const findAssignmentOrThrow = async ({ assignmentId, schoolId }) => {
  const record = await StudentTransportAssignment.findOne({
    _id: assignmentId,
    schoolId,
  }).lean();

  if (!record) {
    throw new ApiError(404, "Student transport assignment not found.");
  }

  return record;
};

export const resolveLocationReference = async ({ locationId, schoolId }) => {
  if (!locationId || !mongoose.Types.ObjectId.isValid(locationId)) {
    return null;
  }

  const location = await findLocationOrThrow({
    locationId,
    schoolId,
  });

  return {
    locationId: location._id,
    locationName: location.locationName,
    pickupPoint: location.pickupPoint,
    landmark: location.landmark,
    area: location.area,
    city: location.city,
    state: location.state,
    country: location.country,
    pincode: location.pincode,
  };
};

export const resolveVehicleReference = async ({ vehicleId, schoolId }) => {
  if (!vehicleId || !mongoose.Types.ObjectId.isValid(vehicleId)) {
    return null;
  }

  const vehicle = await findVehicleOrThrow({
    vehicleId,
    schoolId,
  });

  return {
    vehicleId: vehicle._id,
    snapshot: {
      vehicleName: vehicle.vehicleName,
      registrationNumber: vehicle.registrationNumber,
      capacity: Number(vehicle.capacity ?? 0),
    },
  };
};

export const resolveDriverReference = async ({ driverId, schoolId }) => {
  if (!driverId || !mongoose.Types.ObjectId.isValid(driverId)) {
    return null;
  }

  const driver = await findDriverOrThrow({
    driverId,
    schoolId,
  });

  return {
    driverId: driver._id,
    snapshot: {
      fullName: driver.fullName,
      phoneNumber: driver.phoneNumber,
      licenseNumber: driver.licenseNumber,
    },
  };
};

export const resolveStudentSnapshot = async ({ studentId, schoolId }) => {
  const student = await Student.findOne({
    _id: studentId,
    schoolId,
  }).lean();

  if (!student) {
    throw new ApiError(404, "Student record not found for transport assignment.");
  }

  return {
    studentId: student._id,
    academicYear: normalizeString(student.academicInfo?.academicYear),
    snapshot: {
      fullName:
        `${student.basicProfile?.firstName ?? ""} ${student.basicProfile?.lastName ?? ""}`.trim(),
      admissionNumber: normalizeString(student.academicInfo?.admissionNumber),
      rollNumber: normalizeString(student.academicInfo?.rollNumber),
      className: normalizeString(student.academicInfo?.className),
      section: normalizeString(student.academicInfo?.section),
    },
  };
};

export const getRouteStudentCountMap = async ({ schoolId, routeIds = [] }) => {
  if (routeIds.length === 0) {
    return new Map();
  }

  const summary = await StudentTransportAssignment.aggregate([
    {
      $match: {
        schoolId,
        status: "active",
        routeId: {
          $in: routeIds,
        },
      },
    },
    {
      $group: {
        _id: "$routeId",
        assignedStudentCount: {
          $sum: 1,
        },
      },
    },
  ]);

  return new Map(
    summary.map((item) => [`${item._id}`, Number(item.assignedStudentCount ?? 0)]),
  );
};
