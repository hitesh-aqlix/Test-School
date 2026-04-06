import mongoose from "mongoose";

import { ROLES } from "../constants/roles.js";
import {
  DAY_OF_WEEK_VALUES,
  TIMETABLE_STATUS_VALUES,
} from "../constants/timetable.js";
import ClassTimetable from "../models/ClassTimetable.js";
import PeriodMaster from "../models/PeriodMaster.js";
import Staff from "../models/Staff.js";
import Student from "../models/Student.js";
import ApiError from "../utils/apiError.js";
import {
  serializeClassTimetable,
  serializePeriodMaster,
  serializeTeacherSchedule,
} from "../utils/timetableSerializer.js";

const MAX_PAGE_SIZE = 50;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeString = (value, { fallback = "" } = {}) =>
  typeof value === "string" ? value.trim() : fallback;

const normalizeDate = (value) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const normalizeTime = (value) => {
  const normalizedValue = normalizeString(value);
  return TIME_PATTERN.test(normalizedValue) ? normalizedValue : "";
};

const normalizeBoolean = (value) => {
  if (typeof value === "boolean") {
    return value;
  }

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return false;
};

const normalizeNumber = (value, fallback = null) => {
  if (value === "" || value === null || value === undefined) {
    return fallback;
  }

  const numericValue = Number(value);
  return Number.isNaN(numericValue) ? fallback : numericValue;
};

const normalizeDay = (value) => {
  const normalizedValue = normalizeString(value).toLowerCase();
  return DAY_OF_WEEK_VALUES.includes(normalizedValue) ? normalizedValue : "";
};

const normalizeDays = (values = []) => {
  const normalizedValues = Array.isArray(values)
    ? values.map(normalizeDay).filter(Boolean)
    : [];

  return normalizedValues.length > 0 ? normalizedValues : DAY_OF_WEEK_VALUES;
};

const toMinutes = (time) => {
  const [hours, minutes] = `${time}`.split(":").map(Number);
  return hours * 60 + minutes;
};

const isTimeRangeValid = ({ startTime, endTime }) =>
  Boolean(startTime) &&
  Boolean(endTime) &&
  toMinutes(startTime) < toMinutes(endTime);

const datesOverlap = (leftStart, leftEnd, rightStart, rightEnd) => {
  const normalizedLeftEnd = leftEnd ?? new Date("9999-12-31");
  const normalizedRightEnd = rightEnd ?? new Date("9999-12-31");

  return leftStart <= normalizedRightEnd && rightStart <= normalizedLeftEnd;
};

const parseListOptions = (query = {}) => {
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

const findPeriodMasterOrThrow = async ({ periodId, schoolId }) => {
  const period = await PeriodMaster.findOne({
    _id: periodId,
    schoolId,
  }).lean();

  if (!period) {
    throw new ApiError(404, "Period master record not found.");
  }

  return period;
};

const findClassTimetableOrThrow = async ({ timetableId, schoolId }) => {
  const timetable = await ClassTimetable.findOne({
    _id: timetableId,
    schoolId,
  }).lean();

  if (!timetable) {
    throw new ApiError(404, "Class timetable record not found.");
  }

  return timetable;
};

const resolveSelfStaffIdentity = async (user) => {
  const conditions = [
    ...(mongoose.Types.ObjectId.isValid(user.id)
      ? [{ user: new mongoose.Types.ObjectId(user.id) }]
      : []),
    ...(user.email
      ? [{ "contactInfo.email": user.email.toLowerCase() }]
      : []),
    ...(user.profile?.employeeId
      ? [{ "employmentInfo.employeeCode": user.profile.employeeId }]
      : []),
  ];
  const staff = conditions.length
    ? await Staff.findOne({
        schoolId: user.schoolId,
        $or: conditions,
      }).lean()
    : null;

  if (staff) {
    return {
      teacherName: `${staff.basicProfile.firstName} ${staff.basicProfile.lastName}`.trim(),
      teacherEmployeeCode: staff.employmentInfo.employeeCode,
    };
  }

  const fallbackTeacherName = `${user.profile?.firstName ?? ""} ${user.profile?.lastName ?? ""}`.trim();
  const fallbackTeacherEmployeeCode = normalizeString(user.profile?.employeeId);

  if (!fallbackTeacherName && !fallbackTeacherEmployeeCode) {
    throw new ApiError(
      404,
      "No staff timetable identity is linked to the current account.",
    );
  }

  return {
    teacherName: fallbackTeacherName,
    teacherEmployeeCode: fallbackTeacherEmployeeCode,
  };
};

const resolveSelfStudentContext = async (user) => {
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
  const student = conditions.length
    ? await Student.findOne({
        schoolId: user.schoolId,
        $or: conditions,
      }).lean()
    : null;

  if (student) {
    return {
      studentId: `${student._id}`,
      studentName: `${student.basicProfile.firstName} ${student.basicProfile.lastName}`.trim(),
      admissionNumber: student.academicInfo.admissionNumber,
      className: student.academicInfo.className,
      section: student.academicInfo.section,
      academicYear: student.academicInfo.academicYear,
    };
  }

  const className = normalizeString(user.profile?.className);
  const section = normalizeString(user.profile?.section);

  if (!className || !section) {
    throw new ApiError(
      404,
      "No student timetable context is linked to the current account.",
    );
  }

  return {
    studentId: "",
    studentName: `${user.profile?.firstName ?? ""} ${user.profile?.lastName ?? ""}`.trim(),
    admissionNumber: normalizeString(user.profile?.admissionNumber),
    className,
    section,
    academicYear: "",
  };
};

const validatePeriodPayload = (payload) => {
  if (!payload.periodName) {
    throw new ApiError(422, "Period name is required.");
  }

  if (!payload.academicYear) {
    throw new ApiError(422, "Academic year is required.");
  }

  if (!payload.orderIndex) {
    throw new ApiError(422, "Period order is required.");
  }

  if (!isTimeRangeValid(payload)) {
    throw new ApiError(
      422,
      "Period start time must be before the end time.",
    );
  }
};

const buildPeriodPayload = ({ input, schoolId }) => {
  const payload = {
    schoolId,
    academicYear: normalizeString(input.academicYear),
    periodName: normalizeString(input.periodName),
    periodCode: normalizeString(input.periodCode),
    orderIndex: normalizeNumber(input.orderIndex),
    startTime: normalizeTime(input.startTime),
    endTime: normalizeTime(input.endTime),
    applicableDays: normalizeDays(input.applicableDays),
    isBreak: normalizeBoolean(input.isBreak),
    description: normalizeString(input.description),
    status: TIMETABLE_STATUS_VALUES.includes(input.status)
      ? input.status
      : "active",
  };

  validatePeriodPayload(payload);
  return payload;
};

const ensureUniquePeriodMaster = async ({
  schoolId,
  payload,
  excludePeriodId = null,
}) => {
  const duplicateByOrder = await PeriodMaster.findOne({
    schoolId,
    academicYear: payload.academicYear,
    orderIndex: payload.orderIndex,
    ...(excludePeriodId ? { _id: { $ne: excludePeriodId } } : {}),
  }).lean();

  if (duplicateByOrder) {
    throw new ApiError(
      409,
      "A period master with this order already exists for the academic year.",
    );
  }

  if (payload.periodCode) {
    const duplicateByCode = await PeriodMaster.findOne({
      schoolId,
      academicYear: payload.academicYear,
      periodCode: payload.periodCode,
      ...(excludePeriodId ? { _id: { $ne: excludePeriodId } } : {}),
    }).lean();

    if (duplicateByCode) {
      throw new ApiError(
        409,
        "A period master with this code already exists for the academic year.",
      );
    }
  }
};

const buildPeriodQuery = ({ filters, schoolId }) => {
  const query = {
    schoolId,
  };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { periodName: regex },
      { periodCode: regex },
      { academicYear: regex },
      { description: regex },
    ];
  }

  if (TIMETABLE_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  if (filters.academicYear) {
    query.academicYear = filters.academicYear;
  }

  return query;
};

const buildTimetableSlotPayload = ({ slot, periodMap, index }) => {
  const periodMasterId =
    slot.periodMaster && mongoose.Types.ObjectId.isValid(slot.periodMaster)
      ? new mongoose.Types.ObjectId(slot.periodMaster)
      : null;
  const matchedPeriod = periodMasterId
    ? periodMap.get(`${periodMasterId}`)
    : null;

  const payload = {
    dayOfWeek: normalizeDay(slot.dayOfWeek),
    periodMaster: periodMasterId,
    periodName: normalizeString(slot.periodName) || matchedPeriod?.periodName || "",
    periodCode: normalizeString(slot.periodCode) || matchedPeriod?.periodCode || "",
    periodOrder:
      normalizeNumber(slot.periodOrder) ?? matchedPeriod?.orderIndex ?? null,
    startTime: normalizeTime(slot.startTime) || matchedPeriod?.startTime || "",
    endTime: normalizeTime(slot.endTime) || matchedPeriod?.endTime || "",
    subjectName: normalizeString(slot.subjectName),
    subjectCode: normalizeString(slot.subjectCode),
    teacherName: normalizeString(slot.teacherName),
    teacherEmployeeCode: normalizeString(slot.teacherEmployeeCode),
    roomLabel: normalizeString(slot.roomLabel),
    isBreak: matchedPeriod?.isBreak ?? normalizeBoolean(slot.isBreak),
    remarks: normalizeString(slot.remarks),
  };

  if (!payload.dayOfWeek) {
    throw new ApiError(422, `Slot ${index + 1} requires a valid day.`);
  }

  if (!payload.periodName || !payload.periodOrder) {
    throw new ApiError(
      422,
      `Slot ${index + 1} requires a valid period mapping and period order.`,
    );
  }

  if (!isTimeRangeValid(payload)) {
    throw new ApiError(
      422,
      `Slot ${index + 1} start time must be before the end time.`,
    );
  }

  if (!payload.isBreak && !payload.subjectName) {
    throw new ApiError(422, `Slot ${index + 1} requires a subject name.`);
  }

  if (
    !payload.isBreak &&
    !payload.teacherName &&
    !payload.teacherEmployeeCode
  ) {
    throw new ApiError(
      422,
      `Slot ${index + 1} requires a teacher name or employee code.`,
    );
  }

  return payload;
};

const validateInternalSlotCollisions = (slots = []) => {
  DAY_OF_WEEK_VALUES.forEach((dayOfWeek) => {
    const daySlots = slots
      .filter((slot) => slot.dayOfWeek === dayOfWeek)
      .sort((left, right) => left.periodOrder - right.periodOrder);

    daySlots.forEach((slot, index) => {
      const nextSlot = daySlots[index + 1];

      if (!nextSlot) {
        return;
      }

      if (slot.periodOrder === nextSlot.periodOrder) {
        throw new ApiError(
          422,
          `Duplicate period order found on ${dayOfWeek}.`,
        );
      }

      if (toMinutes(slot.endTime) > toMinutes(nextSlot.startTime)) {
        throw new ApiError(
          422,
          `Overlapping timetable slots found on ${dayOfWeek}.`,
        );
      }
    });
  });
};

const buildTimetablePayload = async ({
  input,
  schoolId,
  currentRecord = null,
}) => {
  const academicYear = normalizeString(input.academicYear ?? currentRecord?.academicYear);
  const className = normalizeString(input.className ?? currentRecord?.className);
  const section = normalizeString(input.section ?? currentRecord?.section);
  const effectiveFrom = normalizeDate(input.effectiveFrom ?? currentRecord?.effectiveFrom);
  const effectiveTo = normalizeDate(input.effectiveTo ?? currentRecord?.effectiveTo);
  const status = TIMETABLE_STATUS_VALUES.includes(input.status)
    ? input.status
    : normalizeString(currentRecord?.status) || "active";
  const rawSlots = input.weeklySlots ?? currentRecord?.weeklySlots ?? [];
  const periodMasterIds = rawSlots
    .map((slot) => slot.periodMaster)
    .filter((periodMasterId) => mongoose.Types.ObjectId.isValid(periodMasterId))
    .map((periodMasterId) => new mongoose.Types.ObjectId(periodMasterId));
  const periods = periodMasterIds.length
    ? await PeriodMaster.find({
        _id: { $in: periodMasterIds },
        schoolId,
      }).lean()
    : [];
  const periodMap = new Map(periods.map((period) => [`${period._id}`, period]));
  const weeklySlots = rawSlots.map((slot, index) =>
    buildTimetableSlotPayload({
      slot,
      periodMap,
      index,
    }),
  );

  if (!academicYear) {
    throw new ApiError(422, "Academic year is required.");
  }

  if (!className || !section) {
    throw new ApiError(422, "Class and section are required.");
  }

  if (!effectiveFrom) {
    throw new ApiError(422, "Effective from date is required.");
  }

  if (effectiveTo && effectiveFrom > effectiveTo) {
    throw new ApiError(
      422,
      "Effective from date must be before the effective to date.",
    );
  }

  if (!Array.isArray(weeklySlots) || weeklySlots.length === 0) {
    throw new ApiError(422, "At least one weekly timetable slot is required.");
  }

  validateInternalSlotCollisions(weeklySlots);

  return {
    schoolId,
    academicYear,
    className,
    section,
    effectiveFrom,
    effectiveTo,
    roomLabel: normalizeString(input.roomLabel ?? currentRecord?.roomLabel),
    notes: normalizeString(input.notes ?? currentRecord?.notes),
    status,
    weeklySlots,
    conflictSummary: {
      lastCheckedAt: new Date(),
      teacherConflictCount: 0,
    },
  };
};

const ensureUniqueClassTimetable = async ({
  schoolId,
  payload,
  excludeTimetableId = null,
}) => {
  const existingTimetables = await ClassTimetable.find({
    schoolId,
    academicYear: payload.academicYear,
    className: payload.className,
    section: payload.section,
    status: "active",
    ...(excludeTimetableId ? { _id: { $ne: excludeTimetableId } } : {}),
  }).lean();

  const conflictingTimetable = existingTimetables.find((timetable) =>
    datesOverlap(
      payload.effectiveFrom,
      payload.effectiveTo,
      timetable.effectiveFrom,
      timetable.effectiveTo,
    ),
  );

  if (conflictingTimetable) {
    throw new ApiError(
      409,
      "An active class timetable already exists for this class, section, and effective date range.",
    );
  }
};

const buildTeacherKey = (slot) =>
  normalizeString(slot.teacherEmployeeCode).toLowerCase() ||
  normalizeString(slot.teacherName).toLowerCase();

const doSlotsConflict = (leftSlot, rightSlot) =>
  leftSlot.dayOfWeek === rightSlot.dayOfWeek &&
  (leftSlot.periodOrder === rightSlot.periodOrder ||
    (toMinutes(leftSlot.startTime) < toMinutes(rightSlot.endTime) &&
      toMinutes(rightSlot.startTime) < toMinutes(leftSlot.endTime)));

const ensureTeacherAssignmentsDoNotConflict = async ({
  schoolId,
  payload,
  excludeTimetableId = null,
}) => {
  const candidateTimetables = await ClassTimetable.find({
    schoolId,
    academicYear: payload.academicYear,
    status: "active",
    ...(excludeTimetableId ? { _id: { $ne: excludeTimetableId } } : {}),
  }).lean();
  const conflicts = [];

  payload.weeklySlots
    .filter((slot) => !slot.isBreak)
    .forEach((slot) => {
      const teacherKey = buildTeacherKey(slot);

      if (!teacherKey) {
        return;
      }

      candidateTimetables.forEach((timetable) => {
        if (
          !datesOverlap(
            payload.effectiveFrom,
            payload.effectiveTo,
            timetable.effectiveFrom,
            timetable.effectiveTo,
          )
        ) {
          return;
        }

        timetable.weeklySlots
          .filter((existingSlot) => !existingSlot.isBreak)
          .forEach((existingSlot) => {
            if (buildTeacherKey(existingSlot) !== teacherKey) {
              return;
            }

            if (!doSlotsConflict(slot, existingSlot)) {
              return;
            }

            conflicts.push({
              teacherName: slot.teacherName || existingSlot.teacherName,
              teacherEmployeeCode:
                slot.teacherEmployeeCode || existingSlot.teacherEmployeeCode,
              dayOfWeek: slot.dayOfWeek,
              periodName: slot.periodName,
            });
          });
      });
    });

  if (conflicts.length > 0) {
    const firstConflict = conflicts[0];
    throw new ApiError(
      409,
      `Teacher timetable conflict detected for ${firstConflict.teacherName || firstConflict.teacherEmployeeCode} on ${firstConflict.dayOfWeek} during ${firstConflict.periodName}.`,
    );
  }
};

const buildTeacherTimetableSourceQuery = ({ filters, schoolId }) => {
  const query = {
    schoolId,
    status:
      filters.status && TIMETABLE_STATUS_VALUES.includes(filters.status)
        ? filters.status
        : "active",
  };

  if (filters.academicYear) {
    query.academicYear = filters.academicYear;
  }

  if (filters.className) {
    query.className = filters.className;
  }

  if (filters.section) {
    query.section = filters.section;
  }

  return query;
};

const flattenTeacherSlots = (timetables = []) =>
  timetables.flatMap((timetable) =>
    (timetable.weeklySlots ?? [])
      .filter((slot) => !slot.isBreak && (slot.teacherName || slot.teacherEmployeeCode))
      .map((slot) => ({
        timetableId: `${timetable._id}`,
        academicYear: timetable.academicYear,
        className: timetable.className,
        section: timetable.section,
        effectiveFrom: timetable.effectiveFrom,
        effectiveTo: timetable.effectiveTo,
        roomLabel: slot.roomLabel || timetable.roomLabel,
        ...slot,
      })),
  );

const filterTeacherSlots = ({ slots, filters }) =>
  slots.filter((slot) => {
    const hasTeacherCodeFilter = Boolean(filters.teacherEmployeeCode);
    const hasTeacherNameFilter = Boolean(filters.teacherName);
    const matchesTeacherCode =
      hasTeacherCodeFilter &&
      slot.teacherEmployeeCode === filters.teacherEmployeeCode;
    const matchesTeacherName =
      hasTeacherNameFilter &&
      new RegExp(escapeRegex(filters.teacherName), "i").test(slot.teacherName);

    if (
      (hasTeacherCodeFilter || hasTeacherNameFilter) &&
      !matchesTeacherCode &&
      !matchesTeacherName
    ) {
      return false;
    }

    if (filters.dayOfWeek && slot.dayOfWeek !== filters.dayOfWeek) {
      return false;
    }

    return true;
  });

const buildClassTimetableQuery = async ({ filters, user }) => {
  const query = {
    schoolId: user.schoolId,
  };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { className: regex },
      { section: regex },
      { academicYear: regex },
      { roomLabel: regex },
      { notes: regex },
      { "weeklySlots.subjectName": regex },
      { "weeklySlots.teacherName": regex },
      { "weeklySlots.teacherEmployeeCode": regex },
    ];
  }

  if (TIMETABLE_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  if (filters.academicYear) {
    query.academicYear = filters.academicYear;
  }

  if (filters.className) {
    query.className = filters.className;
  }

  if (filters.section) {
    query.section = filters.section;
  }

  if (filters.teacherName) {
    query["weeklySlots.teacherName"] = new RegExp(
      escapeRegex(filters.teacherName),
      "i",
    );
  }

  if (filters.teacherEmployeeCode) {
    query["weeklySlots.teacherEmployeeCode"] = filters.teacherEmployeeCode;
  }

  if (user.role === ROLES.STAFF) {
    const staffIdentity = await resolveSelfStaffIdentity(user);
    const assignmentConditions = [
      ...(query.$or ?? []),
      ...(staffIdentity.teacherEmployeeCode
        ? [{ "weeklySlots.teacherEmployeeCode": staffIdentity.teacherEmployeeCode }]
        : []),
      ...(staffIdentity.teacherName
        ? [
            {
              "weeklySlots.teacherName": new RegExp(
                `^${escapeRegex(staffIdentity.teacherName)}$`,
                "i",
              ),
            },
          ]
        : []),
    ];

    if (query.$or?.length) {
      query.$and = [{ $or: query.$or }, { $or: assignmentConditions.slice(query.$or.length) }];
      delete query.$or;
      return query;
    }

    query.$or = assignmentConditions;
  }

  return query;
};

const assertStaffCanAccessTimetable = async ({ record, user }) => {
  if (user.role !== ROLES.STAFF) {
    return;
  }

  const staffIdentity = await resolveSelfStaffIdentity(user);
  const isAssigned = (record.weeklySlots ?? []).some((slot) => {
    if (slot.isBreak) {
      return false;
    }

    if (
      staffIdentity.teacherEmployeeCode &&
      slot.teacherEmployeeCode === staffIdentity.teacherEmployeeCode
    ) {
      return true;
    }

    if (
      staffIdentity.teacherName &&
      normalizeString(slot.teacherName).toLowerCase() ===
        normalizeString(staffIdentity.teacherName).toLowerCase()
    ) {
      return true;
    }

    return false;
  });

  if (!isAssigned) {
    throw new ApiError(
      403,
      "You do not have access to this class timetable.",
    );
  }
};

export const getTimetableSummary = async ({ user }) => {
  const [activePeriods, activeTimetables, allActiveTimetables] = await Promise.all([
    PeriodMaster.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    ClassTimetable.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    ClassTimetable.find({
      schoolId: user.schoolId,
      status: "active",
    })
      .select("weeklySlots className section")
      .lean(),
  ]);
  const instructionSlots = allActiveTimetables.reduce(
    (count, timetable) =>
      count + (timetable.weeklySlots ?? []).filter((slot) => !slot.isBreak).length,
    0,
  );
  const teacherCount = new Set(
    allActiveTimetables.flatMap((timetable) =>
      (timetable.weeklySlots ?? [])
        .filter((slot) => !slot.isBreak)
        .map((slot) => buildTeacherKey(slot))
        .filter(Boolean),
    ),
  ).size;

  return {
    metrics: [
      {
        title: "Active Periods",
        value: activePeriods,
        context: "Configured period master entries available for weekly scheduling.",
      },
      {
        title: "Class Timetables",
        value: activeTimetables,
        context: "Live class timetable records currently mapped in the ERP.",
      },
      {
        title: "Teacher Assignments",
        value: teacherCount,
        context: "Distinct teachers currently assigned to instruction slots.",
      },
      {
        title: "Instruction Slots",
        value: instructionSlots,
        context: "Weekly non-break timetable slots published across active classes.",
      },
    ],
  };
};

export const listPeriodMasters = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
    academicYear: normalizeString(query.academicYear),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildPeriodQuery({
    filters,
    schoolId: user.schoolId,
  });
  const [records, total] = await Promise.all([
    PeriodMaster.find(listQuery)
      .sort({ academicYear: -1, orderIndex: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PeriodMaster.countDocuments(listQuery),
  ]);

  return {
    records: records.map(serializePeriodMaster),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      filters,
    },
  };
};

export const getPeriodMasterById = async ({ periodId, user }) => {
  const record = await findPeriodMasterOrThrow({
    periodId,
    schoolId: user.schoolId,
  });

  return serializePeriodMaster(record);
};

export const createPeriodMaster = async ({ input, user }) => {
  const payload = buildPeriodPayload({
    input,
    schoolId: user.schoolId,
  });

  await ensureUniquePeriodMaster({
    schoolId: user.schoolId,
    payload,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const createdRecord = await PeriodMaster.create(payload);
  const record = await PeriodMaster.findById(createdRecord._id).lean();

  return serializePeriodMaster(record);
};

export const updatePeriodMaster = async ({ periodId, input, user }) => {
  const currentRecord = await findPeriodMasterOrThrow({
    periodId,
    schoolId: user.schoolId,
  });
  const payload = buildPeriodPayload({
    input: {
      ...currentRecord,
      ...input,
    },
    schoolId: user.schoolId,
  });

  await ensureUniquePeriodMaster({
    schoolId: user.schoolId,
    payload,
    excludePeriodId: periodId,
  });

  payload.updatedBy = user.id;
  payload.deactivatedAt =
    payload.status === "inactive" ? currentRecord.deactivatedAt ?? new Date() : null;
  payload.deactivatedBy =
    payload.status === "inactive"
      ? currentRecord.deactivatedBy ?? user.id
      : null;

  const updatedRecord = await PeriodMaster.findOneAndUpdate(
    {
      _id: periodId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  return serializePeriodMaster(updatedRecord);
};

export const updatePeriodMasterStatus = async ({ periodId, input, user }) => {
  const nextStatus = TIMETABLE_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active";
  const updatedRecord = await PeriodMaster.findOneAndUpdate(
    {
      _id: periodId,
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
    throw new ApiError(404, "Period master record not found.");
  }

  return serializePeriodMaster(updatedRecord);
};

export const deactivatePeriodMaster = async ({ periodId, user }) =>
  updatePeriodMasterStatus({
    periodId,
    user,
    input: {
      status: "inactive",
    },
  });

export const listClassTimetables = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
    academicYear: normalizeString(query.academicYear),
    className: normalizeString(query.className),
    section: normalizeString(query.section),
    teacherName: normalizeString(query.teacherName),
    teacherEmployeeCode: normalizeString(query.teacherEmployeeCode),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = await buildClassTimetableQuery({
    filters,
    user,
  });
  const [records, total] = await Promise.all([
    ClassTimetable.find(listQuery)
      .sort({ effectiveFrom: -1, updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ClassTimetable.countDocuments(listQuery),
  ]);

  return {
    records: records.map(serializeClassTimetable),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      filters,
    },
  };
};

export const getClassTimetableById = async ({ timetableId, user }) => {
  const record = await findClassTimetableOrThrow({
    timetableId,
    schoolId: user.schoolId,
  });

  await assertStaffCanAccessTimetable({
    record,
    user,
  });

  return serializeClassTimetable(record);
};

export const createClassTimetable = async ({ input, user }) => {
  const payload = await buildTimetablePayload({
    input,
    schoolId: user.schoolId,
  });

  await ensureUniqueClassTimetable({
    schoolId: user.schoolId,
    payload,
  });
  await ensureTeacherAssignmentsDoNotConflict({
    schoolId: user.schoolId,
    payload,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const createdRecord = await ClassTimetable.create(payload);
  const record = await ClassTimetable.findById(createdRecord._id).lean();
  return serializeClassTimetable(record);
};

export const updateClassTimetable = async ({
  timetableId,
  input,
  user,
}) => {
  const currentRecord = await findClassTimetableOrThrow({
    timetableId,
    schoolId: user.schoolId,
  });
  const payload = await buildTimetablePayload({
    input,
    schoolId: user.schoolId,
    currentRecord,
  });

  await ensureUniqueClassTimetable({
    schoolId: user.schoolId,
    payload,
    excludeTimetableId: timetableId,
  });
  await ensureTeacherAssignmentsDoNotConflict({
    schoolId: user.schoolId,
    payload,
    excludeTimetableId: timetableId,
  });

  payload.updatedBy = user.id;
  payload.deactivatedAt =
    payload.status === "inactive" ? currentRecord.deactivatedAt ?? new Date() : null;
  payload.deactivatedBy =
    payload.status === "inactive"
      ? currentRecord.deactivatedBy ?? user.id
      : null;

  const updatedRecord = await ClassTimetable.findOneAndUpdate(
    {
      _id: timetableId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  return serializeClassTimetable(updatedRecord);
};

export const updateClassTimetableStatus = async ({
  timetableId,
  input,
  user,
}) => {
  const nextStatus = TIMETABLE_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active";
  const updatedRecord = await ClassTimetable.findOneAndUpdate(
    {
      _id: timetableId,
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
    throw new ApiError(404, "Class timetable record not found.");
  }

  return serializeClassTimetable(updatedRecord);
};

export const deactivateClassTimetable = async ({ timetableId, user }) =>
  updateClassTimetableStatus({
    timetableId,
    user,
    input: {
      status: "inactive",
    },
  });

export const getTeacherTimetableView = async ({ query, user, selfOnly = false }) => {
  const filters = {
    status: normalizeString(query.status),
    academicYear: normalizeString(query.academicYear),
    className: normalizeString(query.className),
    section: normalizeString(query.section),
    teacherName: normalizeString(query.teacherName),
    teacherEmployeeCode: normalizeString(query.teacherEmployeeCode),
    dayOfWeek: normalizeDay(query.dayOfWeek),
  };

  if (selfOnly || user.role === ROLES.STAFF) {
    const staffIdentity = await resolveSelfStaffIdentity(user);
    filters.teacherName = staffIdentity.teacherName;
    filters.teacherEmployeeCode = staffIdentity.teacherEmployeeCode;
  }

  const sourceQuery = buildTeacherTimetableSourceQuery({
    filters,
    schoolId: user.schoolId,
  });
  const timetables = await ClassTimetable.find(sourceQuery)
    .sort({ academicYear: -1, className: 1, section: 1 })
    .lean();
  const filteredSlots = filterTeacherSlots({
    slots: flattenTeacherSlots(timetables),
    filters,
  });
  const scheduleMap = filteredSlots.reduce((map, slot) => {
    const teacherKey = buildTeacherKey(slot);

    if (!teacherKey) {
      return map;
    }

    if (!map.has(teacherKey)) {
      map.set(teacherKey, {
        teacher: {
          teacherName: slot.teacherName,
          teacherEmployeeCode: slot.teacherEmployeeCode,
        },
        slots: [],
      });
    }

    map.get(teacherKey).slots.push(slot);
    return map;
  }, new Map());
  const schedules = Array.from(scheduleMap.entries())
    .map(([teacherKey, value]) =>
      serializeTeacherSchedule({
        teacherKey,
        teacher: value.teacher,
        slots: value.slots,
      }),
    )
    .sort((left, right) => left.teacherName.localeCompare(right.teacherName));

  return {
    filters,
    schedules,
  };
};

export const getStudentTimetableView = async ({ user }) => {
  const studentContext = await resolveSelfStudentContext(user);
  const today = new Date();
  const timetables = await ClassTimetable.find({
    schoolId: user.schoolId,
    className: studentContext.className,
    section: studentContext.section,
    status: "active",
    ...(studentContext.academicYear
      ? { academicYear: studentContext.academicYear }
      : {}),
  })
    .sort({ effectiveFrom: -1, updatedAt: -1 })
    .lean();
  const activeTimetable =
    timetables.find((timetable) =>
      datesOverlap(today, today, timetable.effectiveFrom, timetable.effectiveTo),
    ) ?? timetables[0] ?? null;

  return {
    student: studentContext,
    timetable: activeTimetable ? serializeClassTimetable(activeTimetable) : null,
  };
};
