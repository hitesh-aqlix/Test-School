import {
  TRANSPORT_FEE_BILLING_CYCLE_VALUES,
  TRANSPORT_STATUS_VALUES,
} from "../constants/transport.js";
import StudentTransportAssignment from "../models/StudentTransportAssignment.js";
import TransportRoute from "../models/TransportRoute.js";
import ApiError from "../utils/apiError.js";
import {
  serializeStudentTransportAssignment,
  serializeTransportRoute,
} from "../utils/transportSerializer.js";
import {
  buildMeta,
  buildSearchQuery,
  findRouteOrThrow,
  getRouteStudentCountMap,
  normalizeNumber,
  normalizeString,
  parseListOptions,
  resolveDriverReference,
  resolveLocationReference,
  resolveVehicleReference,
} from "./transport.shared.js";

const buildRouteStopPayload = async ({ stop, index, schoolId }) => {
  const locationReference = await resolveLocationReference({
    locationId: stop.locationId,
    schoolId,
  });
  const locationName = normalizeString(stop.locationName) || locationReference?.locationName;

  if (!locationName) {
    throw new ApiError(422, `Route stop ${index + 1} requires a location name.`);
  }

  return {
    locationId: locationReference?.locationId ?? null,
    locationName,
    pickupPoint:
      normalizeString(stop.pickupPoint) || locationReference?.pickupPoint || "",
    landmark: normalizeString(stop.landmark) || locationReference?.landmark || "",
    pickupTime: normalizeString(stop.pickupTime),
    dropTime: normalizeString(stop.dropTime),
    stopFeeAmount: Math.max(normalizeNumber(stop.stopFeeAmount, 0), 0),
    order: Math.max(normalizeNumber(stop.order, index + 1), 0),
    notes: normalizeString(stop.notes),
  };
};

const buildRoutePayload = async ({ input, schoolId, currentRecord = null }) => {
  const routeName = normalizeString(input.routeName ?? currentRecord?.routeName);
  const routeCode = normalizeString(input.routeCode ?? currentRecord?.routeCode);
  const academicYear = normalizeString(
    input.academicYear ?? currentRecord?.academicYear,
  );
  const startReference = await resolveLocationReference({
    locationId: input.startLocationId ?? currentRecord?.startLocationId,
    schoolId,
  });
  const endReference = await resolveLocationReference({
    locationId: input.endLocationId ?? currentRecord?.endLocationId,
    schoolId,
  });
  const vehicleReference = await resolveVehicleReference({
    vehicleId: input.assignedVehicleId ?? currentRecord?.assignedVehicleId,
    schoolId,
  });
  const driverReference = await resolveDriverReference({
    driverId: input.assignedDriverId ?? currentRecord?.assignedDriverId,
    schoolId,
  });
  const rawStops = input.stops ?? currentRecord?.stops ?? [];
  const stops = await Promise.all(
    rawStops.map((stop, index) =>
      buildRouteStopPayload({
        stop,
        index,
        schoolId,
      }),
    ),
  );
  const feeInput = {
    ...(currentRecord?.transportFee ?? {}),
    ...(input.transportFee ?? {}),
  };

  if (!routeName) {
    throw new ApiError(422, "Route name is required.");
  }

  return {
    schoolId,
    routeName,
    routeCode,
    academicYear,
    startLocationId: startReference?.locationId ?? null,
    startLocationName:
      startReference?.locationName ||
      normalizeString(input.startLocationName ?? currentRecord?.startLocationName) ||
      stops[0]?.locationName ||
      "",
    endLocationId: endReference?.locationId ?? null,
    endLocationName:
      endReference?.locationName ||
      normalizeString(input.endLocationName ?? currentRecord?.endLocationName) ||
      stops[stops.length - 1]?.locationName ||
      "",
    assignedVehicleId: vehicleReference?.vehicleId ?? null,
    assignedVehicleSnapshot: vehicleReference?.snapshot ?? {
      vehicleName: "",
      registrationNumber: "",
      capacity: 0,
    },
    assignedDriverId: driverReference?.driverId ?? null,
    assignedDriverSnapshot: driverReference?.snapshot ?? {
      fullName: "",
      phoneNumber: "",
      licenseNumber: "",
    },
    stops: stops.sort((left, right) => left.order - right.order),
    distanceKm: Math.max(
      normalizeNumber(input.distanceKm ?? currentRecord?.distanceKm, 0),
      0,
    ),
    estimatedDurationMinutes: Math.max(
      normalizeNumber(
        input.estimatedDurationMinutes ?? currentRecord?.estimatedDurationMinutes,
        0,
      ),
      0,
    ),
    transportFee: {
      feeTypeName: normalizeString(feeInput.feeTypeName),
      feeTypeCode: normalizeString(feeInput.feeTypeCode),
      amount: Math.max(normalizeNumber(feeInput.amount, 0), 0),
      billingCycle: TRANSPORT_FEE_BILLING_CYCLE_VALUES.includes(
        feeInput.billingCycle,
      )
        ? feeInput.billingCycle
        : "monthly",
      notes: normalizeString(feeInput.notes),
    },
    notes: normalizeString(input.notes ?? currentRecord?.notes),
    status: TRANSPORT_STATUS_VALUES.includes(input.status)
      ? input.status
      : currentRecord?.status ?? "active",
  };
};

const ensureUniqueRoute = async ({
  schoolId,
  payload,
  excludeRouteId = null,
}) => {
  const duplicateRecord = await TransportRoute.findOne({
    schoolId,
    routeName: payload.routeName,
    academicYear: payload.academicYear,
    ...(excludeRouteId ? { _id: { $ne: excludeRouteId } } : {}),
  }).lean();

  if (duplicateRecord) {
    throw new ApiError(
      409,
      "A transport route with the same name already exists for this academic year.",
    );
  }
};

const buildRouteQuery = ({ filters, schoolId }) => {
  const query = { schoolId };
  const searchConditions = buildSearchQuery(filters, [
    "routeName",
    "routeCode",
    "startLocationName",
    "endLocationName",
    "assignedVehicleSnapshot.vehicleName",
    "assignedDriverSnapshot.fullName",
  ]);

  if (searchConditions) {
    query.$or = searchConditions;
  }

  if (TRANSPORT_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  if (filters.academicYear) {
    query.academicYear = filters.academicYear;
  }

  return query;
};

const buildRouteStudentQuery = ({ filters, schoolId, routeId }) => {
  const query = {
    schoolId,
    routeId,
  };
  const searchConditions = buildSearchQuery(filters, [
    "studentSnapshot.fullName",
    "studentSnapshot.admissionNumber",
    "routeSnapshot.routeName",
  ]);

  if (searchConditions) {
    query.$or = searchConditions;
  }

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.className) {
    query["studentSnapshot.className"] = filters.className;
  }

  if (filters.section) {
    query["studentSnapshot.section"] = filters.section;
  }

  if (filters.academicYear) {
    query.academicYear = filters.academicYear;
  }

  return query;
};

export const listTransportRoutes = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
    academicYear: normalizeString(query.academicYear),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildRouteQuery({
    filters,
    schoolId: user.schoolId,
  });
  const [records, total] = await Promise.all([
    TransportRoute.find(listQuery)
      .sort({ academicYear: -1, routeName: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    TransportRoute.countDocuments(listQuery),
  ]);
  const studentCountMap = await getRouteStudentCountMap({
    schoolId: user.schoolId,
    routeIds: records.map((record) => record._id),
  });

  return {
    records: records.map((record) => ({
      ...serializeTransportRoute(record),
      assignedStudentCount: studentCountMap.get(`${record._id}`) ?? 0,
    })),
    meta: buildMeta({ page, limit, total, filters }),
  };
};

export const getTransportRouteById = async ({ routeId, user }) => {
  const record = await findRouteOrThrow({
    routeId,
    schoolId: user.schoolId,
  });
  const studentCountMap = await getRouteStudentCountMap({
    schoolId: user.schoolId,
    routeIds: [record._id],
  });

  return {
    ...serializeTransportRoute(record),
    assignedStudentCount: studentCountMap.get(`${record._id}`) ?? 0,
  };
};

export const createTransportRoute = async ({ input, user }) => {
  const payload = await buildRoutePayload({
    input,
    schoolId: user.schoolId,
  });

  await ensureUniqueRoute({
    schoolId: user.schoolId,
    payload,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const createdRecord = await TransportRoute.create(payload);
  const record = await TransportRoute.findById(createdRecord._id).lean();

  return serializeTransportRoute(record);
};

export const updateTransportRoute = async ({ routeId, input, user }) => {
  const currentRecord = await findRouteOrThrow({
    routeId,
    schoolId: user.schoolId,
  });
  const payload = await buildRoutePayload({
    input,
    schoolId: user.schoolId,
    currentRecord,
  });

  await ensureUniqueRoute({
    schoolId: user.schoolId,
    payload,
    excludeRouteId: routeId,
  });

  payload.updatedBy = user.id;
  payload.deactivatedAt =
    payload.status === "inactive" ? currentRecord.deactivatedAt ?? new Date() : null;
  payload.deactivatedBy =
    payload.status === "inactive"
      ? currentRecord.deactivatedBy ?? user.id
      : null;

  const updatedRecord = await TransportRoute.findOneAndUpdate(
    {
      _id: routeId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  return serializeTransportRoute(updatedRecord);
};

export const updateTransportRouteStatus = async ({
  routeId,
  input,
  user,
}) => {
  const nextStatus = TRANSPORT_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active";
  const updatedRecord = await TransportRoute.findOneAndUpdate(
    {
      _id: routeId,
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
    throw new ApiError(404, "Transport route not found.");
  }

  return serializeTransportRoute(updatedRecord);
};

export const deactivateTransportRoute = async ({ routeId, user }) =>
  updateTransportRouteStatus({
    routeId,
    user,
    input: {
      status: "inactive",
    },
  });

export const listRouteStudents = async ({ routeId, query, user }) => {
  const route = await findRouteOrThrow({
    routeId,
    schoolId: user.schoolId,
  });
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
    className: normalizeString(query.className),
    section: normalizeString(query.section),
    academicYear: normalizeString(query.academicYear),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildRouteStudentQuery({
    filters,
    schoolId: user.schoolId,
    routeId: route._id,
  });
  const [records, total] = await Promise.all([
    StudentTransportAssignment.find(listQuery)
      .sort({ "studentSnapshot.className": 1, "studentSnapshot.rollNumber": 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StudentTransportAssignment.countDocuments(listQuery),
  ]);

  return {
    route: serializeTransportRoute(route),
    records: records.map(serializeStudentTransportAssignment),
    meta: buildMeta({ page, limit, total, filters }),
  };
};
