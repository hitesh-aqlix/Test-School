import mongoose from "mongoose";

import {
  TRANSPORT_ASSIGNMENT_STATUS_VALUES,
  TRANSPORT_FEE_BILLING_CYCLE_VALUES,
} from "../constants/transport.js";
import StudentTransportAssignment from "../models/StudentTransportAssignment.js";
import Student from "../models/Student.js";
import TransportDriver from "../models/TransportDriver.js";
import TransportLocation from "../models/TransportLocation.js";
import TransportRoute from "../models/TransportRoute.js";
import TransportVehicle from "../models/TransportVehicle.js";
import ApiError from "../utils/apiError.js";
import { serializeStudentTransportAssignment } from "../utils/transportSerializer.js";
import {
  buildMeta,
  buildSearchQuery,
  findAssignmentOrThrow,
  findRouteOrThrow,
  normalizeDate,
  normalizeNumber,
  normalizeString,
  parseListOptions,
  resolveLocationReference,
  resolveSelfStudentQuery,
  resolveStudentSnapshot,
} from "./transport.shared.js";

const buildAssignmentPayload = async ({
  input,
  schoolId,
  currentRecord = null,
}) => {
  const studentId = normalizeString(input.studentId ?? `${currentRecord?.studentId ?? ""}`);
  const routeId = normalizeString(input.routeId ?? `${currentRecord?.routeId ?? ""}`);
  const status = TRANSPORT_ASSIGNMENT_STATUS_VALUES.includes(input.status)
    ? input.status
    : currentRecord?.status ?? "active";

  if (!studentId || !routeId) {
    throw new ApiError(422, "Student and route are required for transport assignment.");
  }

  const studentContext = await resolveStudentSnapshot({
    studentId,
    schoolId,
  });
  const route = await findRouteOrThrow({
    routeId,
    schoolId,
  });

  if (route.status !== "active" && status === "active") {
    throw new ApiError(
      409,
      "You can only assign students to active transport routes.",
    );
  }

  const pickupReference = await resolveLocationReference({
    locationId:
      input.pickupLocationId ??
      currentRecord?.pickupLocationId ??
      route.startLocationId,
    schoolId,
  });
  const dropReference = await resolveLocationReference({
    locationId:
      input.dropLocationId ??
      currentRecord?.dropLocationId ??
      route.endLocationId,
    schoolId,
  });
  const feeInput = {
    ...(route.transportFee ?? {}),
    ...(currentRecord?.transportFee ?? {}),
    ...(input.transportFee ?? {}),
  };

  return {
    schoolId,
    studentId: studentContext.studentId,
    routeId: route._id,
    pickupLocationId: pickupReference?.locationId ?? null,
    pickupLocationName:
      pickupReference?.locationName ||
      normalizeString(input.pickupLocationName ?? currentRecord?.pickupLocationName) ||
      route.startLocationName ||
      "",
    dropLocationId: dropReference?.locationId ?? null,
    dropLocationName:
      dropReference?.locationName ||
      normalizeString(input.dropLocationName ?? currentRecord?.dropLocationName) ||
      route.endLocationName ||
      "",
    academicYear:
      normalizeString(input.academicYear ?? currentRecord?.academicYear) ||
      normalizeString(route.academicYear) ||
      studentContext.academicYear,
    assignedOn:
      normalizeDate(input.assignedOn ?? currentRecord?.assignedOn) ?? new Date(),
    effectiveFrom: normalizeDate(input.effectiveFrom ?? currentRecord?.effectiveFrom),
    effectiveTo: normalizeDate(input.effectiveTo ?? currentRecord?.effectiveTo),
    studentSnapshot: studentContext.snapshot,
    routeSnapshot: {
      routeName: route.routeName,
      routeCode: route.routeCode,
      academicYear: route.academicYear,
      startLocationName: route.startLocationName,
      endLocationName: route.endLocationName,
    },
    vehicleSnapshot: {
      vehicleName: route.assignedVehicleSnapshot?.vehicleName ?? "",
      registrationNumber: route.assignedVehicleSnapshot?.registrationNumber ?? "",
    },
    driverSnapshot: {
      fullName: route.assignedDriverSnapshot?.fullName ?? "",
      phoneNumber: route.assignedDriverSnapshot?.phoneNumber ?? "",
    },
    transportFee: {
      feeTypeName: normalizeString(feeInput.feeTypeName),
      feeTypeCode: normalizeString(feeInput.feeTypeCode),
      amount: Math.max(normalizeNumber(feeInput.amount, 0), 0),
      billingCycle: TRANSPORT_FEE_BILLING_CYCLE_VALUES.includes(
        feeInput.billingCycle,
      )
        ? feeInput.billingCycle
        : "monthly",
      linkedFeeReference: normalizeString(feeInput.linkedFeeReference),
    },
    notes: normalizeString(input.notes ?? currentRecord?.notes),
    status,
  };
};

const ensureUniqueActiveAssignment = async ({
  schoolId,
  payload,
  excludeAssignmentId = null,
}) => {
  if (payload.status !== "active") {
    return;
  }

  const duplicateRecord = await StudentTransportAssignment.findOne({
    schoolId,
    studentId: payload.studentId,
    academicYear: payload.academicYear,
    status: "active",
    ...(excludeAssignmentId ? { _id: { $ne: excludeAssignmentId } } : {}),
  }).lean();

  if (duplicateRecord) {
    throw new ApiError(
      409,
      "An active transport assignment already exists for this student in the selected academic year.",
    );
  }
};

const buildAssignmentQuery = ({ filters, schoolId }) => {
  const query = { schoolId };
  const searchConditions = buildSearchQuery(filters, [
    "studentSnapshot.fullName",
    "studentSnapshot.admissionNumber",
    "routeSnapshot.routeName",
    "routeSnapshot.routeCode",
  ]);

  if (searchConditions) {
    query.$or = searchConditions;
  }

  if (TRANSPORT_ASSIGNMENT_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  if (filters.routeId && mongoose.Types.ObjectId.isValid(filters.routeId)) {
    query.routeId = new mongoose.Types.ObjectId(filters.routeId);
  }

  if (filters.studentId && mongoose.Types.ObjectId.isValid(filters.studentId)) {
    query.studentId = new mongoose.Types.ObjectId(filters.studentId);
  }

  if (filters.academicYear) {
    query.academicYear = filters.academicYear;
  }

  if (filters.className) {
    query["studentSnapshot.className"] = filters.className;
  }

  if (filters.section) {
    query["studentSnapshot.section"] = filters.section;
  }

  return query;
};

export const listStudentTransportAssignments = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
    routeId: normalizeString(query.routeId),
    studentId: normalizeString(query.studentId),
    className: normalizeString(query.className),
    section: normalizeString(query.section),
    academicYear: normalizeString(query.academicYear),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildAssignmentQuery({
    filters,
    schoolId: user.schoolId,
  });
  const [records, total] = await Promise.all([
    StudentTransportAssignment.find(listQuery)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StudentTransportAssignment.countDocuments(listQuery),
  ]);

  return {
    records: records.map(serializeStudentTransportAssignment),
    meta: buildMeta({ page, limit, total, filters }),
  };
};

export const getStudentTransportAssignmentById = async ({
  assignmentId,
  user,
}) => {
  const record = await findAssignmentOrThrow({
    assignmentId,
    schoolId: user.schoolId,
  });

  return serializeStudentTransportAssignment(record);
};

export const createStudentTransportAssignment = async ({ input, user }) => {
  const payload = await buildAssignmentPayload({
    input,
    schoolId: user.schoolId,
  });

  await ensureUniqueActiveAssignment({
    schoolId: user.schoolId,
    payload,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const createdRecord = await StudentTransportAssignment.create(payload);
  const record = await StudentTransportAssignment.findById(createdRecord._id).lean();

  return serializeStudentTransportAssignment(record);
};

export const updateStudentTransportAssignment = async ({
  assignmentId,
  input,
  user,
}) => {
  const currentRecord = await findAssignmentOrThrow({
    assignmentId,
    schoolId: user.schoolId,
  });
  const payload = await buildAssignmentPayload({
    input,
    schoolId: user.schoolId,
    currentRecord,
  });

  await ensureUniqueActiveAssignment({
    schoolId: user.schoolId,
    payload,
    excludeAssignmentId: assignmentId,
  });

  payload.updatedBy = user.id;
  payload.deactivatedAt =
    payload.status === "inactive" ? currentRecord.deactivatedAt ?? new Date() : null;
  payload.deactivatedBy =
    payload.status === "inactive"
      ? currentRecord.deactivatedBy ?? user.id
      : null;

  const updatedRecord = await StudentTransportAssignment.findOneAndUpdate(
    {
      _id: assignmentId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  return serializeStudentTransportAssignment(updatedRecord);
};

export const updateStudentTransportAssignmentStatus = async ({
  assignmentId,
  input,
  user,
}) => {
  const nextStatus = TRANSPORT_ASSIGNMENT_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active";
  const updatedRecord = await StudentTransportAssignment.findOneAndUpdate(
    {
      _id: assignmentId,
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
    throw new ApiError(404, "Student transport assignment not found.");
  }

  return serializeStudentTransportAssignment(updatedRecord);
};

export const deactivateStudentTransportAssignment = async ({
  assignmentId,
  user,
}) =>
  updateStudentTransportAssignmentStatus({
    assignmentId,
    user,
    input: {
      status: "inactive",
    },
  });

export const getMyTransportAssignment = async (user) => {
  const student = await Student.findOne(resolveSelfStudentQuery(user)).lean();

  if (!student) {
    throw new ApiError(404, "No student profile is linked to the current account.");
  }

  const assignment =
    (await StudentTransportAssignment.findOne({
      schoolId: user.schoolId,
      studentId: student._id,
      status: "active",
    })
      .sort({ effectiveFrom: -1, createdAt: -1 })
      .lean()) ||
    (await StudentTransportAssignment.findOne({
      schoolId: user.schoolId,
      studentId: student._id,
    })
      .sort({ createdAt: -1 })
      .lean());

  if (!assignment) {
    throw new ApiError(404, "No transport assignment is linked to the current account.");
  }

  return serializeStudentTransportAssignment(assignment);
};

export const getTransportModuleSummary = async ({ user }) => {
  const [
    activeLocations,
    activeVehicles,
    activeDrivers,
    activeRoutes,
    activeAssignments,
    topRouteSummary,
  ] = await Promise.all([
    TransportLocation.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    TransportVehicle.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    TransportDriver.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    TransportRoute.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    StudentTransportAssignment.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    StudentTransportAssignment.aggregate([
      {
        $match: {
          schoolId: user.schoolId,
          status: "active",
        },
      },
      {
        $group: {
          _id: "$routeId",
          routeName: {
            $first: "$routeSnapshot.routeName",
          },
          assignedStudents: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          assignedStudents: -1,
          routeName: 1,
        },
      },
      {
        $limit: 5,
      },
    ]),
  ]);

  return {
    metrics: [
      {
        title: "Active Routes",
        value: activeRoutes,
        context: "Published transport routes currently available for assignments.",
      },
      {
        title: "Assigned Students",
        value: activeAssignments,
        context: "Students who currently have an active transport assignment.",
      },
      {
        title: "Vehicles",
        value: activeVehicles,
        context: "Transport vehicles available for operational routing.",
      },
      {
        title: "Drivers",
        value: activeDrivers,
        context: "Active drivers linked to school transport operations.",
      },
    ],
    operationalSummary: {
      activeLocations,
      activeVehicles,
      activeDrivers,
      activeRoutes,
      activeAssignments,
    },
    topRoutes: topRouteSummary.map((record) => ({
      routeId: record._id,
      routeName: record.routeName,
      assignedStudents: Number(record.assignedStudents ?? 0),
    })),
  };
};
