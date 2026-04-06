import {
  TRANSPORT_STATUS_VALUES,
  TRANSPORT_VEHICLE_TYPE_VALUES,
} from "../constants/transport.js";
import TransportDriver from "../models/TransportDriver.js";
import TransportVehicle from "../models/TransportVehicle.js";
import ApiError from "../utils/apiError.js";
import {
  serializeTransportDriver,
  serializeTransportVehicle,
} from "../utils/transportSerializer.js";
import {
  buildMeta,
  buildSearchQuery,
  findDriverOrThrow,
  findVehicleOrThrow,
  normalizeDate,
  normalizeNumber,
  normalizeString,
  parseListOptions,
} from "./transport.shared.js";

const buildVehiclePayload = ({ input, schoolId }) => ({
  schoolId,
  vehicleName: normalizeString(input.vehicleName),
  registrationNumber: normalizeString(input.registrationNumber).toUpperCase(),
  vehicleType: TRANSPORT_VEHICLE_TYPE_VALUES.includes(input.vehicleType)
    ? input.vehicleType
    : "bus",
  capacity: Math.max(normalizeNumber(input.capacity, 0), 0),
  model: normalizeString(input.model),
  color: normalizeString(input.color),
  gpsEnabled: Boolean(input.gpsEnabled),
  attendantName: normalizeString(input.attendantName),
  attendantPhone: normalizeString(input.attendantPhone),
  insuranceExpiry: normalizeDate(input.insuranceExpiry),
  permitExpiry: normalizeDate(input.permitExpiry),
  fitnessExpiry: normalizeDate(input.fitnessExpiry),
  notes: normalizeString(input.notes),
  status: TRANSPORT_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active",
});

const buildDriverPayload = ({ input, schoolId }) => ({
  schoolId,
  fullName: normalizeString(input.fullName),
  phoneNumber: normalizeString(input.phoneNumber),
  alternatePhoneNumber: normalizeString(input.alternatePhoneNumber),
  email: normalizeString(input.email).toLowerCase(),
  licenseNumber: normalizeString(input.licenseNumber).toUpperCase(),
  licenseExpiry: normalizeDate(input.licenseExpiry),
  experienceYears: Math.max(normalizeNumber(input.experienceYears, 0), 0),
  address: normalizeString(input.address),
  emergencyContactName: normalizeString(input.emergencyContactName),
  emergencyContactPhone: normalizeString(input.emergencyContactPhone),
  notes: normalizeString(input.notes),
  status: TRANSPORT_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active",
});

const ensureUniqueVehicle = async ({
  schoolId,
  payload,
  excludeVehicleId = null,
}) => {
  const duplicateRecord = await TransportVehicle.findOne({
    schoolId,
    registrationNumber: payload.registrationNumber,
    ...(excludeVehicleId ? { _id: { $ne: excludeVehicleId } } : {}),
  }).lean();

  if (duplicateRecord) {
    throw new ApiError(409, "A vehicle with this registration number already exists.");
  }
};

const ensureUniqueDriver = async ({
  schoolId,
  payload,
  excludeDriverId = null,
}) => {
  const duplicateRecord = await TransportDriver.findOne({
    schoolId,
    licenseNumber: payload.licenseNumber,
    ...(excludeDriverId ? { _id: { $ne: excludeDriverId } } : {}),
  }).lean();

  if (duplicateRecord) {
    throw new ApiError(409, "A driver with this license number already exists.");
  }
};

const buildVehicleQuery = ({ filters, schoolId }) => {
  const query = { schoolId };
  const searchConditions = buildSearchQuery(filters, [
    "vehicleName",
    "registrationNumber",
    "model",
    "attendantName",
  ]);

  if (searchConditions) {
    query.$or = searchConditions;
  }

  if (TRANSPORT_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  if (TRANSPORT_VEHICLE_TYPE_VALUES.includes(filters.vehicleType)) {
    query.vehicleType = filters.vehicleType;
  }

  return query;
};

const buildDriverQuery = ({ filters, schoolId }) => {
  const query = { schoolId };
  const searchConditions = buildSearchQuery(filters, [
    "fullName",
    "phoneNumber",
    "licenseNumber",
    "email",
  ]);

  if (searchConditions) {
    query.$or = searchConditions;
  }

  if (TRANSPORT_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  return query;
};

export const listTransportVehicles = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
    vehicleType: normalizeString(query.vehicleType),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildVehicleQuery({
    filters,
    schoolId: user.schoolId,
  });
  const [records, total] = await Promise.all([
    TransportVehicle.find(listQuery)
      .sort({ vehicleName: 1, registrationNumber: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    TransportVehicle.countDocuments(listQuery),
  ]);

  return {
    records: records.map(serializeTransportVehicle),
    meta: buildMeta({ page, limit, total, filters }),
  };
};

export const getTransportVehicleById = async ({ vehicleId, user }) => {
  const record = await findVehicleOrThrow({
    vehicleId,
    schoolId: user.schoolId,
  });

  return serializeTransportVehicle(record);
};

export const createTransportVehicle = async ({ input, user }) => {
  const payload = buildVehiclePayload({
    input,
    schoolId: user.schoolId,
  });

  if (!payload.vehicleName || !payload.registrationNumber) {
    throw new ApiError(422, "Vehicle name and registration number are required.");
  }

  await ensureUniqueVehicle({
    schoolId: user.schoolId,
    payload,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const createdRecord = await TransportVehicle.create(payload);
  const record = await TransportVehicle.findById(createdRecord._id).lean();

  return serializeTransportVehicle(record);
};

export const updateTransportVehicle = async ({ vehicleId, input, user }) => {
  const currentRecord = await findVehicleOrThrow({
    vehicleId,
    schoolId: user.schoolId,
  });
  const payload = buildVehiclePayload({
    input: {
      ...currentRecord,
      ...input,
    },
    schoolId: user.schoolId,
  });

  await ensureUniqueVehicle({
    schoolId: user.schoolId,
    payload,
    excludeVehicleId: vehicleId,
  });

  payload.updatedBy = user.id;
  payload.deactivatedAt =
    payload.status === "inactive" ? currentRecord.deactivatedAt ?? new Date() : null;
  payload.deactivatedBy =
    payload.status === "inactive"
      ? currentRecord.deactivatedBy ?? user.id
      : null;

  const updatedRecord = await TransportVehicle.findOneAndUpdate(
    {
      _id: vehicleId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  return serializeTransportVehicle(updatedRecord);
};

export const updateTransportVehicleStatus = async ({
  vehicleId,
  input,
  user,
}) => {
  const nextStatus = TRANSPORT_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active";
  const updatedRecord = await TransportVehicle.findOneAndUpdate(
    {
      _id: vehicleId,
      schoolId: user.schoolId,
    },
    {
      status: nextStatus,
      updatedBy: user.id,
      deactivatedAt: nextStatus === "inactive" ? new Date() : null,
      deactivatedBy: nextStatus === "inactive" ? user.id : null,
    },
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  if (!updatedRecord) {
    throw new ApiError(404, "Transport vehicle not found.");
  }

  return serializeTransportVehicle(updatedRecord);
};

export const deactivateTransportVehicle = async ({ vehicleId, user }) =>
  updateTransportVehicleStatus({
    vehicleId,
    user,
    input: {
      status: "inactive",
    },
  });

export const listTransportDrivers = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildDriverQuery({
    filters,
    schoolId: user.schoolId,
  });
  const [records, total] = await Promise.all([
    TransportDriver.find(listQuery)
      .sort({ fullName: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    TransportDriver.countDocuments(listQuery),
  ]);

  return {
    records: records.map(serializeTransportDriver),
    meta: buildMeta({ page, limit, total, filters }),
  };
};

export const getTransportDriverById = async ({ driverId, user }) => {
  const record = await findDriverOrThrow({
    driverId,
    schoolId: user.schoolId,
  });

  return serializeTransportDriver(record);
};

export const createTransportDriver = async ({ input, user }) => {
  const payload = buildDriverPayload({
    input,
    schoolId: user.schoolId,
  });

  if (!payload.fullName || !payload.phoneNumber || !payload.licenseNumber) {
    throw new ApiError(
      422,
      "Driver name, phone number, and license number are required.",
    );
  }

  await ensureUniqueDriver({
    schoolId: user.schoolId,
    payload,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const createdRecord = await TransportDriver.create(payload);
  const record = await TransportDriver.findById(createdRecord._id).lean();

  return serializeTransportDriver(record);
};

export const updateTransportDriver = async ({ driverId, input, user }) => {
  const currentRecord = await findDriverOrThrow({
    driverId,
    schoolId: user.schoolId,
  });
  const payload = buildDriverPayload({
    input: {
      ...currentRecord,
      ...input,
    },
    schoolId: user.schoolId,
  });

  await ensureUniqueDriver({
    schoolId: user.schoolId,
    payload,
    excludeDriverId: driverId,
  });

  payload.updatedBy = user.id;
  payload.deactivatedAt =
    payload.status === "inactive" ? currentRecord.deactivatedAt ?? new Date() : null;
  payload.deactivatedBy =
    payload.status === "inactive"
      ? currentRecord.deactivatedBy ?? user.id
      : null;

  const updatedRecord = await TransportDriver.findOneAndUpdate(
    {
      _id: driverId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  return serializeTransportDriver(updatedRecord);
};

export const updateTransportDriverStatus = async ({
  driverId,
  input,
  user,
}) => {
  const nextStatus = TRANSPORT_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active";
  const updatedRecord = await TransportDriver.findOneAndUpdate(
    {
      _id: driverId,
      schoolId: user.schoolId,
    },
    {
      status: nextStatus,
      updatedBy: user.id,
      deactivatedAt: nextStatus === "inactive" ? new Date() : null,
      deactivatedBy: nextStatus === "inactive" ? user.id : null,
    },
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  if (!updatedRecord) {
    throw new ApiError(404, "Transport driver not found.");
  }

  return serializeTransportDriver(updatedRecord);
};

export const deactivateTransportDriver = async ({ driverId, user }) =>
  updateTransportDriverStatus({
    driverId,
    user,
    input: {
      status: "inactive",
    },
  });
