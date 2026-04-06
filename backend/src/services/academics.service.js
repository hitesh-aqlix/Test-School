import {
  ACADEMIC_STATUS_VALUES,
  getAcademicsEntityDefinition,
} from "../constants/academics.js";
import { ROLES } from "../constants/roles.js";
import { getAcademicModel } from "../models/Academics.js";
import ApiError from "../utils/apiError.js";
import { serializeAcademicRecord } from "../utils/academicSerializer.js";

const MAX_PAGE_SIZE = 50;

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeString = (value, { fallback = "" } = {}) =>
  typeof value === "string" ? value.trim() : fallback;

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

const normalizeDate = (value) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const normalizeStringArray = (value = [], itemMax = 120) => {
  if (Array.isArray(value)) {
    return value
      .map((item) => normalizeString(item))
      .filter(Boolean)
      .map((item) => item.slice(0, itemMax));
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => item.slice(0, itemMax));
  }

  return [];
};

const getAcademicContext = (entityKey) => {
  const definition = getAcademicsEntityDefinition(entityKey);
  const Model = getAcademicModel(entityKey);

  if (!definition || !Model) {
    throw new ApiError(404, "Academic setup type is not available.");
  }

  return {
    definition,
    Model,
  };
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

const normalizeFieldValue = (config, value) => {
  if (config.type === "string") {
    return normalizeString(value);
  }

  if (config.type === "number") {
    return normalizeNumber(value);
  }

  if (config.type === "boolean") {
    return normalizeBoolean(value);
  }

  if (config.type === "date") {
    return normalizeDate(value);
  }

  if (config.type === "stringArray") {
    return normalizeStringArray(value, config.itemMax);
  }

  return value;
};

const buildPayload = ({ definition, input, schoolId }) =>
  Object.entries(definition.fields).reduce(
    (payload, [fieldKey, config]) => ({
      ...payload,
      [fieldKey]: normalizeFieldValue(config, input[fieldKey]),
    }),
    {
      schoolId,
      status: ACADEMIC_STATUS_VALUES.includes(input.status)
        ? input.status
        : "active",
    },
  );

const mergeRecordInput = (definition, currentRecord, input = {}) =>
  Object.keys(definition.fields).reduce(
    (values, fieldKey) => ({
      ...values,
      [fieldKey]:
        input[fieldKey] === undefined ? currentRecord[fieldKey] : input[fieldKey],
    }),
    {
      status: input.status ?? currentRecord.status,
    },
  );

const validateBusinessRules = ({ definition, payload }) => {
  if (definition.key === "class-teachers") {
    if (
      payload.effectiveFrom &&
      payload.effectiveTo &&
      payload.effectiveFrom > payload.effectiveTo
    ) {
      throw new ApiError(
        422,
        "Class teacher effective end date must be after the start date.",
      );
    }
  }

  if (definition.key === "academic-events") {
    if (
      payload.startDate &&
      payload.endDate &&
      payload.startDate > payload.endDate
    ) {
      throw new ApiError(
        422,
        "Academic event end date must be after the start date.",
      );
    }

    if (
      payload.audienceScope === "class-section" &&
      (!payload.className || !payload.section)
    ) {
      throw new ApiError(
        422,
        "Class-specific academic events require both class and section.",
      );
    }
  }

  if (definition.key === "academic-holidays") {
    if (
      payload.startDate &&
      payload.endDate &&
      payload.startDate > payload.endDate
    ) {
      throw new ApiError(
        422,
        "Academic holiday end date must be after the start date.",
      );
    }

    if (
      payload.scope === "class-section" &&
      (!payload.className || !payload.section)
    ) {
      throw new ApiError(
        422,
        "Class-specific academic holidays require both class and section.",
      );
    }
  }
};

const buildListQuery = ({ definition, filters, user }) => {
  const query = {
    schoolId: user.schoolId,
  };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = definition.searchFields.map((fieldKey) => ({
      [fieldKey]: regex,
    }));
  }

  if (ACADEMIC_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  if (definition.fields.academicYear && filters.academicYear) {
    query.academicYear = filters.academicYear;
  }

  if (definition.fields.className && filters.className) {
    query.className = filters.className;
  }

  if (definition.fields.section && filters.section) {
    query.section = filters.section;
  }

  if (
    definition.fields.startDate &&
    definition.fields.endDate &&
    (filters.startDate || filters.endDate)
  ) {
    query.$and = query.$and ?? [];

    if (filters.startDate) {
      query.$and.push({
        endDate: {
          $gte: normalizeDate(filters.startDate),
        },
      });
    }

    if (filters.endDate) {
      query.$and.push({
        startDate: {
          $lte: normalizeDate(filters.endDate),
        },
      });
    }
  }

  if (user.role === ROLES.STUDENT) {
    query.status = "active";

    if (definition.fields.className && user.profile?.className) {
      query.className = user.profile.className;
    }

    if (definition.fields.section && user.profile?.section) {
      query.section = user.profile.section;
    }

    if (definition.fields.academicYear && user.profile?.academicYear) {
      query.academicYear = user.profile.academicYear;
    }
  }

  return query;
};

const findAcademicRecordOrThrow = async ({
  Model,
  recordId,
  schoolId,
  label,
}) => {
  const record = await Model.findOne({
    _id: recordId,
    schoolId,
  }).lean();

  if (!record) {
    throw new ApiError(404, `${label} record not found.`);
  }

  return record;
};

const assertStudentRecordAccess = ({ definition, record, user }) => {
  if (user.role !== ROLES.STUDENT) {
    return;
  }

  const className = normalizeString(user.profile?.className);
  const section = normalizeString(user.profile?.section);
  const academicYear = normalizeString(user.profile?.academicYear);

  if (record.status !== "active") {
    throw new ApiError(404, `${definition.singularLabel} record not found.`);
  }

  if (definition.fields.className && className && record.className !== className) {
    throw new ApiError(403, "You do not have access to this academic record.");
  }

  if (definition.fields.section && section && record.section !== section) {
    throw new ApiError(403, "You do not have access to this academic record.");
  }

  if (
    definition.fields.academicYear &&
    academicYear &&
    record.academicYear !== academicYear
  ) {
    throw new ApiError(403, "You do not have access to this academic record.");
  }
};

const ensureUniqueAcademicRecord = async ({
  Model,
  definition,
  schoolId,
  payload,
  excludeRecordId = null,
}) => {
  if (!definition.uniqueFields?.length) {
    return;
  }

  const duplicateQuery = {
    schoolId,
    ...(excludeRecordId ? { _id: { $ne: excludeRecordId } } : {}),
  };

  definition.uniqueFields.forEach((fieldKey) => {
    const value = payload[fieldKey];

    if (typeof value === "string") {
      duplicateQuery[fieldKey] = new RegExp(
        `^${escapeRegex(value)}$`,
        "i",
      );
      return;
    }

    duplicateQuery[fieldKey] = value;
  });

  const duplicateRecord = await Model.findOne(duplicateQuery).lean();

  if (duplicateRecord) {
    throw new ApiError(
      409,
      `${definition.singularLabel} with the same mapped details already exists.`,
    );
  }
};

const getCalendarWindow = (query = {}) => {
  const today = new Date();
  const startDate =
    normalizeDate(query.startDate) ??
    new Date(today.getFullYear(), today.getMonth(), 1);
  const endDate =
    normalizeDate(query.endDate) ??
    new Date(today.getFullYear(), today.getMonth() + 2, 0);

  return {
    startDate,
    endDate,
  };
};

const buildStudentCalendarScope = (user) => {
  const className = normalizeString(user.profile?.className);
  const section = normalizeString(user.profile?.section);

  const eventConditions = [
    {
      audienceScope: "whole-school",
    },
    {
      audienceScope: "students-only",
    },
  ];
  const holidayConditions = [
    {
      scope: "whole-school",
    },
  ];

  if (className && section) {
    eventConditions.push({
      audienceScope: "class-section",
      className,
      section,
    });
    holidayConditions.push({
      scope: "class-section",
      className,
      section,
    });
  }

  return {
    eventConditions,
    holidayConditions,
  };
};

const buildScopedCalendarConditions = ({ className, section }) => {
  if (!className && !section) {
    return {
      eventConditions: [],
      holidayConditions: [],
    };
  }

  const classScope = {
    audienceScope: "class-section",
    ...(className ? { className } : {}),
    ...(section ? { section } : {}),
  };
  const holidayScope = {
    scope: "class-section",
    ...(className ? { className } : {}),
    ...(section ? { section } : {}),
  };

  return {
    eventConditions: [
      {
        audienceScope: {
          $in: ["whole-school", "staff-only", "students-only"],
        },
      },
      classScope,
    ],
    holidayConditions: [
      {
        scope: "whole-school",
      },
      holidayScope,
    ],
  };
};

const buildCalendarQueries = ({ query, user }) => {
  const { startDate, endDate } = getCalendarWindow(query);
  const eventQuery = {
    schoolId: user.schoolId,
    status: "active",
    startDate: {
      $lte: endDate,
    },
    endDate: {
      $gte: startDate,
    },
  };
  const holidayQuery = {
    schoolId: user.schoolId,
    status: "active",
    startDate: {
      $lte: endDate,
    },
    endDate: {
      $gte: startDate,
    },
  };

  if (query.academicYear) {
    eventQuery.academicYear = normalizeString(query.academicYear);
    holidayQuery.academicYear = normalizeString(query.academicYear);
  }

  const scopedConditions =
    user.role === ROLES.STUDENT
      ? buildStudentCalendarScope(user)
      : buildScopedCalendarConditions({
          className: normalizeString(query.className),
          section: normalizeString(query.section),
        });

  if (scopedConditions.eventConditions.length) {
    eventQuery.$or = scopedConditions.eventConditions;
  }

  if (scopedConditions.holidayConditions.length) {
    holidayQuery.$or = scopedConditions.holidayConditions;
  }

  return {
    startDate,
    endDate,
    eventQuery,
    holidayQuery,
  };
};

export const listAcademicRecords = async ({ entityKey, query, user }) => {
  const { definition, Model } = getAcademicContext(entityKey);
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status, { fallback: "active" }) || "active",
    academicYear: normalizeString(query.academicYear),
    className: normalizeString(query.className),
    section: normalizeString(query.section),
    startDate: normalizeString(query.startDate),
    endDate: normalizeString(query.endDate),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildListQuery({
    definition,
    filters,
    user,
  });

  const [records, total] = await Promise.all([
    Model.find(listQuery)
      .sort(definition.defaultSort ?? { updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Model.countDocuments(listQuery),
  ]);

  return {
    definition,
    records: records.map((record) => serializeAcademicRecord(record, definition)),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      filters,
    },
  };
};

export const getAcademicRecordById = async ({ entityKey, recordId, user }) => {
  const { definition, Model } = getAcademicContext(entityKey);
  const record = await findAcademicRecordOrThrow({
    Model,
    recordId,
    schoolId: user.schoolId,
    label: definition.singularLabel,
  });
  assertStudentRecordAccess({
    definition,
    record,
    user,
  });

  return serializeAcademicRecord(record, definition);
};

export const createAcademicRecord = async ({ entityKey, input, user }) => {
  const { definition, Model } = getAcademicContext(entityKey);
  const payload = buildPayload({
    definition,
    input,
    schoolId: user.schoolId,
  });

  validateBusinessRules({
    definition,
    payload,
  });

  await ensureUniqueAcademicRecord({
    Model,
    definition,
    schoolId: user.schoolId,
    payload,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const createdRecord = await Model.create(payload);
  const record = await Model.findById(createdRecord._id).lean();
  return serializeAcademicRecord(record, definition);
};

export const updateAcademicRecord = async ({
  entityKey,
  recordId,
  input,
  user,
}) => {
  const { definition, Model } = getAcademicContext(entityKey);
  const currentRecord = await findAcademicRecordOrThrow({
    Model,
    recordId,
    schoolId: user.schoolId,
    label: definition.singularLabel,
  });
  const mergedInput = mergeRecordInput(definition, currentRecord, input);
  const payload = buildPayload({
    definition,
    input: mergedInput,
    schoolId: user.schoolId,
  });

  validateBusinessRules({
    definition,
    payload,
  });

  await ensureUniqueAcademicRecord({
    Model,
    definition,
    schoolId: user.schoolId,
    payload,
    excludeRecordId: recordId,
  });

  payload.updatedBy = user.id;
  payload.deactivatedAt =
    payload.status === "inactive" ? currentRecord.deactivatedAt ?? new Date() : null;
  payload.deactivatedBy =
    payload.status === "inactive"
      ? currentRecord.deactivatedBy ?? user.id
      : null;

  const updatedRecord = await Model.findOneAndUpdate(
    {
      _id: recordId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  if (!updatedRecord) {
    throw new ApiError(404, `${definition.singularLabel} record not found.`);
  }

  return serializeAcademicRecord(updatedRecord, definition);
};

export const updateAcademicRecordStatus = async ({
  entityKey,
  recordId,
  input,
  user,
}) => {
  const { definition, Model } = getAcademicContext(entityKey);
  const nextStatus = ACADEMIC_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active";

  const updatedRecord = await Model.findOneAndUpdate(
    {
      _id: recordId,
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
    throw new ApiError(404, `${definition.singularLabel} record not found.`);
  }

  return serializeAcademicRecord(updatedRecord, definition);
};

export const deactivateAcademicRecord = async ({ entityKey, recordId, user }) =>
  updateAcademicRecordStatus({
    entityKey,
    recordId,
    user,
    input: {
      status: "inactive",
    },
  });

export const getAcademicsSummary = async ({ user }) => {
  const SubjectAssignment = getAcademicModel("subject-assignments");
  const ClassTeacherAssignment = getAcademicModel("class-teachers");
  const TeacherExpertise = getAcademicModel("teacher-expertise");
  const AcademicEvent = getAcademicModel("academic-events");
  const AcademicHoliday = getAcademicModel("academic-holidays");
  const today = new Date();

  const [
    activeSubjectAssignments,
    activeClassTeachers,
    activeTeacherExpertise,
    upcomingEvents,
    upcomingHolidays,
  ] = await Promise.all([
    SubjectAssignment.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    ClassTeacherAssignment.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    TeacherExpertise.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    AcademicEvent.countDocuments({
      schoolId: user.schoolId,
      status: "active",
      endDate: {
        $gte: today,
      },
    }),
    AcademicHoliday.countDocuments({
      schoolId: user.schoolId,
      status: "active",
      endDate: {
        $gte: today,
      },
    }),
  ]);

  return {
    metrics: [
      {
        title: "Subject Assignments",
        value: activeSubjectAssignments,
        context: "Active curriculum mappings across class and section combinations.",
      },
      {
        title: "Class Teachers",
        value: activeClassTeachers,
        context: "Class mentor ownership records currently active in the ERP.",
      },
      {
        title: "Teacher Expertise",
        value: activeTeacherExpertise,
        context: "Teacher expertise profiles supporting academic planning and allocation.",
      },
      {
        title: "Upcoming Events",
        value: upcomingEvents,
        context: "Scheduled academic events that are still upcoming or in progress.",
      },
      {
        title: "Upcoming Holidays",
        value: upcomingHolidays,
        context: "Holiday records that still affect the academic calendar ahead.",
      },
    ],
  };
};

export const getAcademicCalendar = async ({ query, user }) => {
  const AcademicEvent = getAcademicModel("academic-events");
  const AcademicHoliday = getAcademicModel("academic-holidays");
  const { startDate, endDate, eventQuery, holidayQuery } = buildCalendarQueries({
    query,
    user,
  });

  const [events, holidays] = await Promise.all([
    AcademicEvent.find(eventQuery).sort({ startDate: 1 }).lean(),
    AcademicHoliday.find(holidayQuery).sort({ startDate: 1 }).lean(),
  ]);

  const items = [
    ...events.map((event) => ({
      id: `${event._id}`,
      type: "event",
      entityKey: "academic-events",
      title: event.title,
      category: event.eventType,
      startDate: event.startDate,
      endDate: event.endDate,
      academicYear: event.academicYear,
      className: event.className,
      section: event.section,
      scope: event.audienceScope,
      venue: event.venue,
      status: event.eventStatus || event.status,
      description: event.description || event.remarks || "",
    })),
    ...holidays.map((holiday) => ({
      id: `${holiday._id}`,
      type: "holiday",
      entityKey: "academic-holidays",
      title: holiday.title,
      category: holiday.holidayType,
      startDate: holiday.startDate,
      endDate: holiday.endDate,
      academicYear: holiday.academicYear,
      className: holiday.className,
      section: holiday.section,
      scope: holiday.scope,
      venue: "",
      status: holiday.status,
      description: holiday.description || holiday.remarks || "",
    })),
  ].sort(
    (left, right) =>
      new Date(left.startDate).getTime() - new Date(right.startDate).getTime(),
  );

  return {
    startDate,
    endDate,
    items,
  };
};

export const getStudentAcademicView = async ({ query, user }) => {
  const className = normalizeString(user.profile?.className);
  const section = normalizeString(user.profile?.section);
  const academicYear = normalizeString(user.profile?.academicYear);
  const subjectAssignmentsResult = await listAcademicRecords({
    entityKey: "subject-assignments",
    query: {
      ...query,
      className,
      section,
      academicYear,
      status: "active",
      page: 1,
      limit: 25,
    },
    user,
  });
  const classTeacherAssignmentsResult = await listAcademicRecords({
    entityKey: "class-teachers",
    query: {
      ...query,
      className,
      section,
      academicYear,
      status: "active",
      page: 1,
      limit: 10,
    },
    user,
  });
  const calendar = await getAcademicCalendar({
    query: {
      ...query,
      className,
      section,
      academicYear,
    },
    user,
  });

  return {
    classContext: {
      academicYear,
      className,
      section,
    },
    subjectAssignments: subjectAssignmentsResult.records,
    classTeachers: classTeacherAssignmentsResult.records,
    calendar: calendar.items,
  };
};
