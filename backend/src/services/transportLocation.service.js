import { TRANSPORT_STATUS_VALUES } from "../constants/transport.js";
import TransportLocation from "../models/TransportLocation.js";
import ApiError from "../utils/apiError.js";
import { serializeTransportLocation } from "../utils/transportSerializer.js";
import {
  buildMeta,
  buildSearchQuery,
  findLocationOrThrow,
  normalizeNumber,
  normalizeString,
  parseListOptions,
} from "./transport.shared.js";

const buildLocationPayload = ({ input, schoolId }) => ({
  schoolId,
  locationName: normalizeString(input.locationName),
  locationCode: normalizeString(input.locationCode),
  pickupPoint: normalizeString(input.pickupPoint),
  landmark: normalizeString(input.landmark),
  area: normalizeString(input.area),
  city: normalizeString(input.city),
  state: normalizeString(input.state),
  country: normalizeString(input.country),
  pincode: normalizeString(input.pincode),
  distanceKm: Math.max(normalizeNumber(input.distanceKm, 0), 0),
  notes: normalizeString(input.notes),
  status: TRANSPORT_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active",
});

const ensureUniqueLocation = async ({
  schoolId,
  payload,
  excludeLocationId = null,
}) => {
  const duplicateRecord = await TransportLocation.findOne({
    schoolId,
    locationName: payload.locationName,
    pickupPoint: payload.pickupPoint,
    ...(excludeLocationId ? { _id: { $ne: excludeLocationId } } : {}),
  }).lean();

  if (duplicateRecord) {
    throw new ApiError(409, "A transport location with this pickup point already exists.");
  }
};

const buildLocationQuery = ({ filters, schoolId }) => {
  const query = { schoolId };
  const searchConditions = buildSearchQuery(filters, [
    "locationName",
    "locationCode",
    "pickupPoint",
    "landmark",
    "area",
    "city",
  ]);

  if (searchConditions) {
    query.$or = searchConditions;
  }

  if (TRANSPORT_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  if (filters.city) {
    query.city = filters.city;
  }

  return query;
};

export const listTransportLocations = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
    city: normalizeString(query.city),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildLocationQuery({
    filters,
    schoolId: user.schoolId,
  });
  const [records, total] = await Promise.all([
    TransportLocation.find(listQuery)
      .sort({ locationName: 1, pickupPoint: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    TransportLocation.countDocuments(listQuery),
  ]);

  return {
    records: records.map(serializeTransportLocation),
    meta: buildMeta({ page, limit, total, filters }),
  };
};

export const getTransportLocationById = async ({ locationId, user }) => {
  const record = await findLocationOrThrow({
    locationId,
    schoolId: user.schoolId,
  });

  return serializeTransportLocation(record);
};

export const createTransportLocation = async ({ input, user }) => {
  const payload = buildLocationPayload({
    input,
    schoolId: user.schoolId,
  });

  if (!payload.locationName) {
    throw new ApiError(422, "Location name is required.");
  }

  await ensureUniqueLocation({
    schoolId: user.schoolId,
    payload,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const createdRecord = await TransportLocation.create(payload);
  const record = await TransportLocation.findById(createdRecord._id).lean();

  return serializeTransportLocation(record);
};

export const updateTransportLocation = async ({ locationId, input, user }) => {
  const currentRecord = await findLocationOrThrow({
    locationId,
    schoolId: user.schoolId,
  });
  const payload = buildLocationPayload({
    input: {
      ...currentRecord,
      ...input,
    },
    schoolId: user.schoolId,
  });

  await ensureUniqueLocation({
    schoolId: user.schoolId,
    payload,
    excludeLocationId: locationId,
  });

  payload.updatedBy = user.id;
  payload.deactivatedAt =
    payload.status === "inactive" ? currentRecord.deactivatedAt ?? new Date() : null;
  payload.deactivatedBy =
    payload.status === "inactive"
      ? currentRecord.deactivatedBy ?? user.id
      : null;

  const updatedRecord = await TransportLocation.findOneAndUpdate(
    {
      _id: locationId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  return serializeTransportLocation(updatedRecord);
};

export const updateTransportLocationStatus = async ({
  locationId,
  input,
  user,
}) => {
  const nextStatus = TRANSPORT_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active";
  const updatedRecord = await TransportLocation.findOneAndUpdate(
    {
      _id: locationId,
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
    throw new ApiError(404, "Transport location not found.");
  }

  return serializeTransportLocation(updatedRecord);
};

export const deactivateTransportLocation = async ({ locationId, user }) =>
  updateTransportLocationStatus({
    locationId,
    user,
    input: {
      status: "inactive",
    },
  });
