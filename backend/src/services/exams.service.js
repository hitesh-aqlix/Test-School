import mongoose from "mongoose";

import { PERMISSIONS } from "../constants/permissions.js";
import { ROLES } from "../constants/roles.js";
import {
  EXAM_OVERALL_RESULT_VALUES,
  EXAM_RESULT_RECORD_STATUS_VALUES,
  EXAM_SCHEDULE_STATUS_VALUES,
  EXAM_SUBJECT_ATTENDANCE_VALUES,
} from "../constants/exams.js";
import ExamSchedule from "../models/ExamSchedule.js";
import Staff from "../models/Staff.js";
import Student from "../models/Student.js";
import StudentExamResult from "../models/StudentExamResult.js";
import ApiError from "../utils/apiError.js";
import {
  serializeExamSchedule,
  serializeStudentExamResult,
} from "../utils/examSerializer.js";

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

const normalizeNumber = (value, fallback = null) => {
  if (value === "" || value === null || value === undefined) {
    return fallback;
  }

  const numericValue = Number(value);
  return Number.isNaN(numericValue) ? fallback : numericValue;
};

const normalizeTime = (value) => {
  const normalizedValue = normalizeString(value);
  return TIME_PATTERN.test(normalizedValue) ? normalizedValue : "";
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

const formatFullName = (...parts) =>
  parts
    .filter(Boolean)
    .map((part) => `${part}`.trim())
    .filter(Boolean)
    .join(" ");

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const buildSubjectKey = (subject) =>
  normalizeString(subject?.subjectCode).toLowerCase() ||
  normalizeString(subject?.subjectName).toLowerCase();

const findExamScheduleOrThrow = async ({ scheduleId, schoolId }) => {
  const schedule = await ExamSchedule.findOne({
    _id: scheduleId,
    schoolId,
  }).lean();

  if (!schedule) {
    throw new ApiError(404, "Exam schedule record not found.");
  }

  return schedule;
};

const findExamResultOrThrow = async ({ resultId, schoolId }) => {
  const result = await StudentExamResult.findOne({
    _id: resultId,
    schoolId,
  }).lean();

  if (!result) {
    throw new ApiError(404, "Exam result record not found.");
  }

  return result;
};

const buildSelfStudentQuery = (user) => {
  const conditions = [
    ...(isValidObjectId(user.id)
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

const findSelfStudentOrThrow = async (user) => {
  const student = await Student.findOne(buildSelfStudentQuery(user)).lean();

  if (!student) {
    throw new ApiError(404, "No student profile is linked to the current account.");
  }

  return student;
};

const resolveSelfStaffIdentity = async (user) => {
  const conditions = [
    ...(isValidObjectId(user.id)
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
      teacherName: formatFullName(
        staff.basicProfile?.firstName,
        staff.basicProfile?.middleName,
        staff.basicProfile?.lastName,
      ),
      teacherEmployeeCode: normalizeString(
        staff.employmentInfo?.employeeCode,
      ),
    };
  }

  const teacherName = formatFullName(
    user.profile?.firstName,
    user.profile?.lastName,
  );
  const teacherEmployeeCode = normalizeString(user.profile?.employeeId);

  if (!teacherName && !teacherEmployeeCode) {
    throw new ApiError(
      404,
      "No staff identity is linked to the current account for marks entry.",
    );
  }

  return {
    teacherName,
    teacherEmployeeCode,
  };
};

const buildStudentSnapshot = (student) => ({
  studentName: formatFullName(
    student.basicProfile?.firstName,
    student.basicProfile?.middleName,
    student.basicProfile?.lastName,
  ),
  admissionNumber: normalizeString(student.academicInfo?.admissionNumber),
  rollNumber: normalizeString(student.academicInfo?.rollNumber),
  className: normalizeString(student.academicInfo?.className),
  section: normalizeString(student.academicInfo?.section),
});

const getScheduleStudents = async ({ schedule, schoolId }) =>
  Student.find({
    schoolId,
    status: "active",
    studentStatus: { $nin: ["inactive", "transferred", "alumni"] },
    "academicInfo.className": schedule.className,
    "academicInfo.section": schedule.section,
    ...(schedule.academicYear
      ? { "academicInfo.academicYear": schedule.academicYear }
      : {}),
  })
    .sort({
      "academicInfo.rollNumber": 1,
      "basicProfile.firstName": 1,
    })
    .lean();

const buildScheduleSubjectPayload = ({ subject, index }) => {
  const subjectName = normalizeString(subject.subjectName);
  const examDate = normalizeDate(subject.examDate);
  const maxMarks = normalizeNumber(subject.maxMarks);
  const passMarks = Math.max(normalizeNumber(subject.passMarks, 0) ?? 0, 0);

  if (!subjectName) {
    throw new ApiError(422, `Subject ${index + 1} requires a subject name.`);
  }

  if (!examDate) {
    throw new ApiError(422, `Subject ${index + 1} requires a valid exam date.`);
  }

  if (maxMarks === null || maxMarks <= 0) {
    throw new ApiError(
      422,
      `Subject ${index + 1} requires a valid maximum marks value.`,
    );
  }

  if (passMarks > maxMarks) {
    throw new ApiError(
      422,
      `Subject ${index + 1} pass marks cannot exceed max marks.`,
    );
  }

  return {
    subjectName,
    subjectCode: normalizeString(subject.subjectCode),
    examDate,
    startTime: normalizeTime(subject.startTime),
    endTime: normalizeTime(subject.endTime),
    maxMarks,
    passMarks,
    teacherName: normalizeString(subject.teacherName),
    teacherEmployeeCode: normalizeString(subject.teacherEmployeeCode),
    roomLabel: normalizeString(subject.roomLabel),
    remarks: normalizeString(subject.remarks),
  };
};

const ensureUniqueSubjectKeys = (subjectSchedules = []) => {
  const seenKeys = new Set();

  subjectSchedules.forEach((subject, index) => {
    const subjectKey = buildSubjectKey(subject);

    if (!subjectKey) {
      throw new ApiError(
        422,
        `Subject ${index + 1} requires a subject name or code.`,
      );
    }

    if (seenKeys.has(subjectKey)) {
      throw new ApiError(
        409,
        `Duplicate subject schedule found for ${subject.subjectName}.`,
      );
    }

    seenKeys.add(subjectKey);
  });
};

const deriveScheduleDateRange = ({ subjectSchedules, input, currentRecord = null }) => {
  const explicitStartDate = normalizeDate(
    input.startDate ?? currentRecord?.startDate,
  );
  const explicitEndDate = normalizeDate(input.endDate ?? currentRecord?.endDate);
  const sortedDates = subjectSchedules
    .map((subject) => subject.examDate)
    .sort((left, right) => left.getTime() - right.getTime());
  const firstDate = sortedDates[0] ?? null;
  const lastDate = sortedDates.at(-1) ?? firstDate ?? null;

  return {
    startDate: explicitStartDate ?? firstDate,
    endDate: explicitEndDate ?? lastDate,
  };
};

const buildSchedulePayload = ({ input, schoolId, currentRecord = null }) => {
  const subjectSchedules = (
    input.subjectSchedules ??
    currentRecord?.subjectSchedules ??
    []
  ).map((subject, index) =>
    buildScheduleSubjectPayload({
      subject,
      index,
    }),
  );

  if (!subjectSchedules.length) {
    throw new ApiError(422, "At least one exam subject schedule is required.");
  }

  ensureUniqueSubjectKeys(subjectSchedules);

  const { startDate, endDate } = deriveScheduleDateRange({
    subjectSchedules,
    input,
    currentRecord,
  });
  const payload = {
    schoolId,
    examTypeName: normalizeString(
      input.examTypeName ?? currentRecord?.examTypeName,
    ),
    examTypeCode: normalizeString(
      input.examTypeCode ?? currentRecord?.examTypeCode,
    ),
    examName: normalizeString(input.examName ?? currentRecord?.examName),
    academicYear: normalizeString(
      input.academicYear ?? currentRecord?.academicYear,
    ),
    className: normalizeString(input.className ?? currentRecord?.className),
    section: normalizeString(input.section ?? currentRecord?.section),
    startDate,
    endDate,
    subjectSchedules,
    subjectCount: subjectSchedules.length,
    totalMaxMarks: subjectSchedules.reduce(
      (total, subject) => total + Number(subject.maxMarks ?? 0),
      0,
    ),
    notes: normalizeString(input.notes ?? currentRecord?.notes),
    status: EXAM_SCHEDULE_STATUS_VALUES.includes(input.status)
      ? input.status
      : normalizeString(currentRecord?.status) || "draft",
  };

  if (!payload.examTypeName) {
    throw new ApiError(422, "Exam type is required.");
  }

  if (!payload.examName) {
    throw new ApiError(422, "Exam name is required.");
  }

  if (!payload.academicYear) {
    throw new ApiError(422, "Academic year is required.");
  }

  if (!payload.className || !payload.section) {
    throw new ApiError(422, "Class and section are required.");
  }

  if (!payload.startDate || !payload.endDate) {
    throw new ApiError(422, "Exam start and end dates are required.");
  }

  if (payload.startDate > payload.endDate) {
    throw new ApiError(
      422,
      "Exam start date must be before or equal to the end date.",
    );
  }

  return payload;
};

const ensureUniqueExamSchedule = async ({
  schoolId,
  payload,
  excludeScheduleId = null,
}) => {
  const duplicateSchedule = await ExamSchedule.findOne({
    schoolId,
    academicYear: payload.academicYear,
    className: payload.className,
    section: payload.section,
    examName: payload.examName,
    ...(excludeScheduleId ? { _id: { $ne: excludeScheduleId } } : {}),
  }).lean();

  if (duplicateSchedule) {
    throw new ApiError(
      409,
      "An exam schedule with the same name already exists for this class and section.",
    );
  }
};

const buildScheduleQuery = ({ filters, schoolId }) => {
  const query = {
    schoolId,
  };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { examTypeName: regex },
      { examTypeCode: regex },
      { examName: regex },
      { academicYear: regex },
      { className: regex },
      { section: regex },
      { "subjectSchedules.subjectName": regex },
      { "subjectSchedules.teacherName": regex },
    ];
  }

  if (filters.status && EXAM_SCHEDULE_STATUS_VALUES.includes(filters.status)) {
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

  if (filters.examTypeName) {
    query.examTypeName = new RegExp(escapeRegex(filters.examTypeName), "i");
  }

  return query;
};

const buildResultQuery = ({ filters, schoolId, studentId = null }) => {
  const query = {
    schoolId,
  };

  if (studentId) {
    query.student = studentId;
  }

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { examName: regex },
      { examTypeName: regex },
      { "studentSnapshot.studentName": regex },
      { "studentSnapshot.admissionNumber": regex },
      { "studentSnapshot.rollNumber": regex },
      { className: regex },
      { section: regex },
    ];
  }

  if (filters.scheduleId && isValidObjectId(filters.scheduleId)) {
    query.examSchedule = new mongoose.Types.ObjectId(filters.scheduleId);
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

  if (filters.examName) {
    query.examName = new RegExp(escapeRegex(filters.examName), "i");
  }

  if (
    filters.status &&
    EXAM_RESULT_RECORD_STATUS_VALUES.includes(filters.status)
  ) {
    query.status = filters.status;
  }

  return query;
};

const buildResultSummaryPayload = (records = []) => {
  const sortedRecords = [...records].sort((left, right) => {
    if (left.rank === null && right.rank !== null) {
      return 1;
    }

    if (left.rank !== null && right.rank === null) {
      return -1;
    }

    return (
      Number(left.rank ?? Number.MAX_SAFE_INTEGER) -
        Number(right.rank ?? Number.MAX_SAFE_INTEGER) ||
      Number(right.percentage ?? 0) - Number(left.percentage ?? 0) ||
      Number(right.totalObtainedMarks ?? 0) -
        Number(left.totalObtainedMarks ?? 0)
    );
  });
  const topper = sortedRecords.find((record) => record.rank === 1) ?? sortedRecords[0] ?? null;

  return {
    totalResults: records.length,
    publishedResults: records.filter((record) => record.status === "published").length,
    finalizedResults: records.filter((record) => record.status === "finalized").length,
    passCount: records.filter((record) => record.overallResult === "pass").length,
    failCount: records.filter((record) => record.overallResult === "fail").length,
    incompleteCount: records.filter((record) => record.overallResult === "incomplete").length,
    topper: topper
      ? {
          studentName: topper.student.studentName,
          percentage: topper.percentage,
          rank: topper.rank,
        }
      : null,
  };
};

export const getExamsSummary = async ({ user }) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [
    activeSchedules,
    publishedResults,
    totalResultRecords,
    upcomingPapers,
  ] = await Promise.all([
    ExamSchedule.countDocuments({
      schoolId: user.schoolId,
      status: { $ne: "inactive" },
    }),
    StudentExamResult.countDocuments({
      schoolId: user.schoolId,
      status: "published",
    }),
    StudentExamResult.countDocuments({
      schoolId: user.schoolId,
    }),
    ExamSchedule.aggregate([
      { $match: { schoolId: user.schoolId, status: { $ne: "inactive" } } },
      { $unwind: "$subjectSchedules" },
      { $match: { "subjectSchedules.examDate": { $gte: today } } },
      { $count: "count" },
    ]),
  ]);

  return {
    metrics: [
      {
        title: "Exam Schedules",
        value: activeSchedules,
        context: "Published and draft exam plans configured across classes and sections.",
      },
      {
        title: "Result Records",
        value: totalResultRecords,
        context: "Student-level mark records currently maintained in the results register.",
      },
      {
        title: "Published Results",
        value: publishedResults,
        context: "Results already released for student self-service access.",
      },
      {
        title: "Upcoming Papers",
        value: Number(upcomingPapers[0]?.count ?? 0),
        context: "Subject papers still scheduled on or after today.",
      },
    ],
  };
};

export const listExamSchedules = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
    academicYear: normalizeString(query.academicYear),
    className: normalizeString(query.className),
    section: normalizeString(query.section),
    examTypeName: normalizeString(query.examTypeName),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildScheduleQuery({
    filters,
    schoolId: user.schoolId,
  });
  const [records, total] = await Promise.all([
    ExamSchedule.find(listQuery)
      .sort({ startDate: -1, examName: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ExamSchedule.countDocuments(listQuery),
  ]);

  return {
    records: records.map(serializeExamSchedule),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      filters,
    },
  };
};

export const getExamScheduleById = async ({ scheduleId, user }) => {
  const schedule = await findExamScheduleOrThrow({
    scheduleId,
    schoolId: user.schoolId,
  });

  return serializeExamSchedule(schedule);
};

export const createExamSchedule = async ({ input, user }) => {
  const payload = buildSchedulePayload({
    input,
    schoolId: user.schoolId,
  });

  await ensureUniqueExamSchedule({
    schoolId: user.schoolId,
    payload,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const createdRecord = await ExamSchedule.create(payload);
  const record = await ExamSchedule.findById(createdRecord._id).lean();
  return serializeExamSchedule(record);
};

export const updateExamSchedule = async ({ scheduleId, input, user }) => {
  const currentRecord = await findExamScheduleOrThrow({
    scheduleId,
    schoolId: user.schoolId,
  });
  const payload = buildSchedulePayload({
    input: {
      ...currentRecord,
      ...input,
    },
    schoolId: user.schoolId,
    currentRecord,
  });

  await ensureUniqueExamSchedule({
    schoolId: user.schoolId,
    payload,
    excludeScheduleId: scheduleId,
  });

  payload.updatedBy = user.id;
  payload.deactivatedAt =
    payload.status === "inactive" ? currentRecord.deactivatedAt ?? new Date() : null;
  payload.deactivatedBy =
    payload.status === "inactive"
      ? currentRecord.deactivatedBy ?? user.id
      : null;

  const updatedRecord = await ExamSchedule.findOneAndUpdate(
    {
      _id: scheduleId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  return serializeExamSchedule(updatedRecord);
};

export const updateExamScheduleStatus = async ({
  scheduleId,
  input,
  user,
}) => {
  const nextStatus = EXAM_SCHEDULE_STATUS_VALUES.includes(input.status)
    ? input.status
    : "draft";
  const updatedRecord = await ExamSchedule.findOneAndUpdate(
    {
      _id: scheduleId,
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
    throw new ApiError(404, "Exam schedule record not found.");
  }

  return serializeExamSchedule(updatedRecord);
};

export const deactivateExamSchedule = async ({ scheduleId, user }) =>
  updateExamScheduleStatus({
    scheduleId,
    user,
    input: {
      status: "inactive",
    },
  });

const getEditableSubjectContext = async ({ schedule, user }) => {
  if (user.role === ROLES.ADMIN) {
    return {
      visibleSubjects: schedule.subjectSchedules ?? [],
      editableSubjectKeys: new Set(
        (schedule.subjectSchedules ?? []).map((subject) => buildSubjectKey(subject)),
      ),
    };
  }

  const staffIdentity = await resolveSelfStaffIdentity(user);
  const visibleSubjects = (schedule.subjectSchedules ?? []).filter((subject) => {
    if (
      staffIdentity.teacherEmployeeCode &&
      normalizeString(subject.teacherEmployeeCode) ===
        staffIdentity.teacherEmployeeCode
    ) {
      return true;
    }

    if (
      staffIdentity.teacherName &&
      normalizeString(subject.teacherName).toLowerCase() ===
        normalizeString(staffIdentity.teacherName).toLowerCase()
    ) {
      return true;
    }

    return false;
  });

  if (!visibleSubjects.length) {
    throw new ApiError(
      403,
      "You are not assigned to any subjects in this exam schedule.",
    );
  }

  return {
    visibleSubjects,
    editableSubjectKeys: new Set(
      visibleSubjects.map((subject) => buildSubjectKey(subject)),
    ),
  };
};

const normalizeAttendanceStatus = (value, fallback = "present") =>
  EXAM_SUBJECT_ATTENDANCE_VALUES.includes(value) ? value : fallback;

const deriveSubjectResultStatus = ({
  attendanceStatus,
  obtainedMarks,
  passMarks,
}) => {
  if (attendanceStatus === "absent") {
    return "absent";
  }

  if (attendanceStatus === "exempt") {
    return "exempt";
  }

  if (obtainedMarks === null || obtainedMarks === undefined) {
    return "pending";
  }

  return Number(obtainedMarks) >= Number(passMarks ?? 0) ? "pass" : "fail";
};

const buildMergedSubjectResults = ({
  schedule,
  editableSubjectKeys,
  entrySubjectResults = [],
  existingSubjectResults = [],
}) => {
  const existingMap = new Map(
    existingSubjectResults.map((subject) => [buildSubjectKey(subject), subject]),
  );
  const entryMap = new Map();

  entrySubjectResults.forEach((subject, index) => {
    const subjectKey = buildSubjectKey(subject);

    if (!subjectKey) {
      throw new ApiError(
        422,
        `Marks entry subject ${index + 1} requires a subject name or code.`,
      );
    }

    if (!editableSubjectKeys.has(subjectKey)) {
      throw new ApiError(
        403,
        "You can only update marks for subjects assigned to your access scope.",
      );
    }

    entryMap.set(subjectKey, subject);
  });

  return (schedule.subjectSchedules ?? []).map((scheduleSubject) => {
    const subjectKey = buildSubjectKey(scheduleSubject);
    const existingSubject = existingMap.get(subjectKey);
    const entrySubject = entryMap.get(subjectKey);
    const hasEditableIncoming = editableSubjectKeys.has(subjectKey) && entrySubject;
    const attendanceStatus = normalizeAttendanceStatus(
      hasEditableIncoming
        ? entrySubject.attendanceStatus
        : existingSubject?.attendanceStatus,
      "present",
    );
    const rawObtainedMarks = hasEditableIncoming
      ? entrySubject.obtainedMarks
      : existingSubject?.obtainedMarks;
    const obtainedMarks =
      attendanceStatus === "absent"
        ? 0
        : attendanceStatus === "exempt"
          ? null
          : normalizeNumber(rawObtainedMarks);

    if (
      attendanceStatus === "present" &&
      obtainedMarks !== null &&
      (obtainedMarks < 0 || obtainedMarks > Number(scheduleSubject.maxMarks ?? 0))
    ) {
      throw new ApiError(
        422,
        `Obtained marks for ${scheduleSubject.subjectName} must be between 0 and ${scheduleSubject.maxMarks}.`,
      );
    }

    return {
      subjectName: scheduleSubject.subjectName,
      subjectCode: scheduleSubject.subjectCode,
      maxMarks: Number(scheduleSubject.maxMarks ?? 0),
      passMarks: Number(scheduleSubject.passMarks ?? 0),
      obtainedMarks,
      attendanceStatus,
      resultStatus: deriveSubjectResultStatus({
        attendanceStatus,
        obtainedMarks,
        passMarks: scheduleSubject.passMarks,
      }),
      grade: hasEditableIncoming
        ? normalizeString(entrySubject.grade)
        : normalizeString(existingSubject?.grade),
      remarks: hasEditableIncoming
        ? normalizeString(entrySubject.remarks)
        : normalizeString(existingSubject?.remarks),
    };
  });
};

const buildResultSummary = (subjectResults = []) => {
  const evaluatedSubjects = subjectResults.filter(
    (subject) => subject.attendanceStatus !== "exempt",
  );
  const totalMaxMarks = evaluatedSubjects.reduce(
    (total, subject) => total + Number(subject.maxMarks ?? 0),
    0,
  );
  const totalObtainedMarks = evaluatedSubjects.reduce(
    (total, subject) => total + Number(subject.obtainedMarks ?? 0),
    0,
  );
  const passCount = subjectResults.filter(
    (subject) => subject.resultStatus === "pass",
  ).length;
  const failCount = subjectResults.filter(
    (subject) => subject.resultStatus === "fail",
  ).length;
  const absentCount = subjectResults.filter(
    (subject) => subject.resultStatus === "absent",
  ).length;
  const hasPending = subjectResults.some(
    (subject) => subject.resultStatus === "pending",
  );
  const overallResult = hasPending
    ? "incomplete"
    : failCount > 0 || absentCount > 0
      ? "fail"
      : "pass";

  if (!EXAM_OVERALL_RESULT_VALUES.includes(overallResult)) {
    throw new ApiError(500, "Unable to derive the exam result summary.");
  }

  return {
    subjectCount: subjectResults.length,
    totalMaxMarks,
    totalObtainedMarks,
    percentage:
      totalMaxMarks > 0
        ? Number(((totalObtainedMarks / totalMaxMarks) * 100).toFixed(2))
        : 0,
    passCount,
    failCount,
    absentCount,
    overallResult,
  };
};

const recalculateScheduleRanks = async ({ scheduleId, schoolId }) => {
  const records = await StudentExamResult.find({
    schoolId,
    examSchedule: scheduleId,
  }).lean();
  const sortedRecords = [...records].sort((left, right) => {
    if (left.overallResult === "incomplete" && right.overallResult !== "incomplete") {
      return 1;
    }

    if (left.overallResult !== "incomplete" && right.overallResult === "incomplete") {
      return -1;
    }

    return (
      Number(right.percentage ?? 0) - Number(left.percentage ?? 0) ||
      Number(right.totalObtainedMarks ?? 0) - Number(left.totalObtainedMarks ?? 0) ||
      normalizeString(left.studentSnapshot?.rollNumber).localeCompare(
        normalizeString(right.studentSnapshot?.rollNumber),
      ) ||
      normalizeString(left.studentSnapshot?.studentName).localeCompare(
        normalizeString(right.studentSnapshot?.studentName),
      )
    );
  });
  const operations = [];
  let previousRank = 0;
  let previousScoreKey = "";

  sortedRecords.forEach((record, index) => {
    const isIncomplete = record.overallResult === "incomplete";
    const scoreKey = `${record.percentage}-${record.totalObtainedMarks}-${record.overallResult}`;
    const nextRank = isIncomplete
      ? null
      : scoreKey === previousScoreKey
        ? previousRank
        : index + 1;

    if (!isIncomplete) {
      previousRank = nextRank;
      previousScoreKey = scoreKey;
    }

    if (record.rank !== nextRank) {
      operations.push({
        updateOne: {
          filter: { _id: record._id },
          update: {
            $set: {
              rank: nextRank,
            },
          },
        },
      });
    }
  });

  if (operations.length > 0) {
    await StudentExamResult.bulkWrite(operations, { ordered: false });
  }
};

const buildMarksRegisterResponse = ({
  schedule,
  students,
  resultRecords,
  visibleSubjects,
}) => {
  const resultMap = new Map(
    resultRecords.map((record) => [record.student.toString(), record]),
  );
  const roster = students.map((student) => {
    const existingRecord = resultMap.get(student._id.toString());
    const existingSubjectMap = new Map(
      (existingRecord?.subjectResults ?? []).map((subject) => [
        buildSubjectKey(subject),
        subject,
      ]),
    );

    return {
      studentId: student._id.toString(),
      studentName: formatFullName(
        student.basicProfile?.firstName,
        student.basicProfile?.middleName,
        student.basicProfile?.lastName,
      ),
      admissionNumber: normalizeString(student.academicInfo?.admissionNumber),
      rollNumber: normalizeString(student.academicInfo?.rollNumber),
      subjectResults: visibleSubjects.map((subject) => {
        const existingSubject = existingSubjectMap.get(buildSubjectKey(subject));

        return {
          subjectName: subject.subjectName,
          subjectCode: subject.subjectCode,
          maxMarks: Number(subject.maxMarks ?? 0),
          passMarks: Number(subject.passMarks ?? 0),
          obtainedMarks: existingSubject?.obtainedMarks ?? null,
          attendanceStatus: existingSubject?.attendanceStatus ?? "present",
          resultStatus: existingSubject?.resultStatus ?? "pending",
          grade: existingSubject?.grade ?? "",
          remarks: existingSubject?.remarks ?? "",
        };
      }),
      resultSummary: existingRecord
        ? {
            totalObtainedMarks: Number(existingRecord.totalObtainedMarks ?? 0),
            percentage: Number(existingRecord.percentage ?? 0),
            overallResult: existingRecord.overallResult ?? "incomplete",
            rank: existingRecord.rank ?? null,
            status: existingRecord.status ?? "draft",
          }
        : null,
    };
  });

  return {
    schedule: serializeExamSchedule(schedule),
    visibleSubjects: visibleSubjects.map((subject) => ({
      subjectName: subject.subjectName,
      subjectCode: subject.subjectCode,
      maxMarks: Number(subject.maxMarks ?? 0),
      passMarks: Number(subject.passMarks ?? 0),
      examDate: subject.examDate instanceof Date
        ? subject.examDate.toISOString()
        : subject.examDate,
      teacherName: subject.teacherName ?? "",
      teacherEmployeeCode: subject.teacherEmployeeCode ?? "",
    })),
    summary: {
      totalStudents: students.length,
      enteredResults: resultRecords.length,
      publishedResults: resultRecords.filter((record) => record.status === "published")
        .length,
      finalizedResults: resultRecords.filter((record) => record.status === "finalized")
        .length,
    },
    roster,
  };
};

export const getExamMarksRegister = async ({ scheduleId, user }) => {
  const schedule = await findExamScheduleOrThrow({
    scheduleId,
    schoolId: user.schoolId,
  });
  const { visibleSubjects } = await getEditableSubjectContext({
    schedule,
    user,
  });
  const [students, resultRecords] = await Promise.all([
    getScheduleStudents({
      schedule,
      schoolId: user.schoolId,
    }),
    StudentExamResult.find({
      schoolId: user.schoolId,
      examSchedule: schedule._id,
    }).lean(),
  ]);

  return buildMarksRegisterResponse({
    schedule,
    students,
    resultRecords,
    visibleSubjects,
  });
};

export const saveExamMarksRegister = async ({ scheduleId, input, user }) => {
  const schedule = await findExamScheduleOrThrow({
    scheduleId,
    schoolId: user.schoolId,
  });

  if (schedule.status === "inactive") {
    throw new ApiError(409, "Marks cannot be entered for an inactive exam schedule.");
  }

  const entries = Array.isArray(input.entries) ? input.entries : [];

  if (entries.length === 0) {
    throw new ApiError(422, "At least one student marks entry is required.");
  }

  const nextStatus = EXAM_RESULT_RECORD_STATUS_VALUES.includes(input.status)
    ? input.status
    : "draft";
  const { visibleSubjects, editableSubjectKeys } = await getEditableSubjectContext({
    schedule,
    user,
  });
  const [students, existingResults] = await Promise.all([
    getScheduleStudents({
      schedule,
      schoolId: user.schoolId,
    }),
    StudentExamResult.find({
      schoolId: user.schoolId,
      examSchedule: schedule._id,
    }).lean(),
  ]);
  const studentMap = new Map(students.map((student) => [student._id.toString(), student]));
  const existingResultMap = new Map(
    existingResults.map((record) => [record.student.toString(), record]),
  );
  const operations = entries.map((entry, index) => {
    const student = studentMap.get(normalizeString(entry.studentId));

    if (!student) {
      throw new ApiError(
        404,
        `Student record ${index + 1} is not available in the selected schedule class.`,
      );
    }

    const existingRecord = existingResultMap.get(student._id.toString());
    const subjectResults = buildMergedSubjectResults({
      schedule,
      editableSubjectKeys,
      entrySubjectResults: entry.subjectResults ?? [],
      existingSubjectResults: existingRecord?.subjectResults ?? [],
    });
    const summary = buildResultSummary(subjectResults);
    const payload = {
      schoolId: user.schoolId,
      examSchedule: schedule._id,
      student: student._id,
      academicYear: schedule.academicYear,
      className: schedule.className,
      section: schedule.section,
      examTypeName: schedule.examTypeName,
      examName: schedule.examName,
      studentSnapshot: buildStudentSnapshot(student),
      subjectResults,
      ...summary,
      remarks: normalizeString(entry.remarks ?? existingRecord?.remarks),
      status: nextStatus,
      enteredBy: existingRecord?.enteredBy ?? user.id,
      updatedBy: user.id,
      publishedAt: nextStatus === "published" ? new Date() : null,
      publishedBy: nextStatus === "published" ? user.id : null,
    };

    return {
      updateOne: {
        filter: {
          schoolId: user.schoolId,
          examSchedule: schedule._id,
          student: student._id,
        },
        update: {
          $set: payload,
        },
        upsert: true,
      },
    };
  });

  await StudentExamResult.bulkWrite(operations, { ordered: false });
  await recalculateScheduleRanks({
    scheduleId: schedule._id,
    schoolId: user.schoolId,
  });

  const updatedResultRecords = await StudentExamResult.find({
    schoolId: user.schoolId,
    examSchedule: schedule._id,
  }).lean();

  return buildMarksRegisterResponse({
    schedule,
    students,
    resultRecords: updatedResultRecords,
    visibleSubjects,
  });
};

export const listClassResults = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    scheduleId: normalizeString(query.scheduleId),
    academicYear: normalizeString(query.academicYear),
    className: normalizeString(query.className),
    section: normalizeString(query.section),
    examName: normalizeString(query.examName),
    status: normalizeString(query.status),
  };
  const { page, limit } = parseListOptions(query);
  const listQuery = buildResultQuery({
    filters,
    schoolId: user.schoolId,
  });
  const records = await StudentExamResult.find(listQuery).lean();
  const serializedRecords = records
    .map(serializeStudentExamResult)
    .sort((left, right) => {
      if (left.rank === null && right.rank !== null) {
        return 1;
      }

      if (left.rank !== null && right.rank === null) {
        return -1;
      }

      return (
        Number(left.rank ?? Number.MAX_SAFE_INTEGER) -
          Number(right.rank ?? Number.MAX_SAFE_INTEGER) ||
        Number(right.percentage ?? 0) - Number(left.percentage ?? 0) ||
        Number(right.totalObtainedMarks ?? 0) -
          Number(left.totalObtainedMarks ?? 0) ||
        normalizeString(left.student.rollNumber).localeCompare(
          normalizeString(right.student.rollNumber),
        )
      );
    });
  const total = serializedRecords.length;
  const paginatedRecords = serializedRecords.slice(
    (page - 1) * limit,
    (page - 1) * limit + limit,
  );
  const schedule =
    filters.scheduleId && isValidObjectId(filters.scheduleId)
      ? await ExamSchedule.findOne({
          _id: filters.scheduleId,
          schoolId: user.schoolId,
        }).lean()
      : null;

  return {
    records: paginatedRecords,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      filters,
    },
    summary: buildResultSummaryPayload(serializedRecords),
    schedule: schedule ? serializeExamSchedule(schedule) : null,
  };
};

export const getExamResultById = async ({ resultId, user }) => {
  const resultRecord = await findExamResultOrThrow({
    resultId,
    schoolId: user.schoolId,
  });

  if (user.role === ROLES.STUDENT) {
    const student = await findSelfStudentOrThrow(user);

    if (`${resultRecord.student}` !== `${student._id}`) {
      throw new ApiError(403, "You do not have access to this exam result.");
    }

    if (resultRecord.status !== "published") {
      throw new ApiError(404, "This exam result is not published yet.");
    }
  }

  const schedule = await ExamSchedule.findOne({
    _id: resultRecord.examSchedule,
    schoolId: user.schoolId,
  }).lean();

  return {
    result: serializeStudentExamResult(resultRecord),
    schedule: schedule ? serializeExamSchedule(schedule) : null,
  };
};

export const getStudentResults = async ({ studentId, user }) => {
  const student = await Student.findOne({
    _id: studentId,
    schoolId: user.schoolId,
  }).lean();

  if (!student) {
    throw new ApiError(404, "Student record not found.");
  }

  const records = await StudentExamResult.find({
    schoolId: user.schoolId,
    student: student._id,
  })
    .sort({ academicYear: -1, updatedAt: -1 })
    .lean();
  const serializedResults = records.map(serializeStudentExamResult);

  return {
    student: {
      id: student._id.toString(),
      studentName: formatFullName(
        student.basicProfile?.firstName,
        student.basicProfile?.middleName,
        student.basicProfile?.lastName,
      ),
      admissionNumber: normalizeString(student.academicInfo?.admissionNumber),
      rollNumber: normalizeString(student.academicInfo?.rollNumber),
      className: normalizeString(student.academicInfo?.className),
      section: normalizeString(student.academicInfo?.section),
      academicYear: normalizeString(student.academicInfo?.academicYear),
    },
    summary: buildResultSummaryPayload(serializedResults),
    results: serializedResults,
  };
};

export const getMyResults = async (user) => {
  const student = await findSelfStudentOrThrow(user);
  const records = await StudentExamResult.find({
    schoolId: user.schoolId,
    student: student._id,
    status: "published",
  })
    .sort({ academicYear: -1, updatedAt: -1 })
    .lean();
  const serializedResults = records.map(serializeStudentExamResult);

  return {
    student: {
      id: student._id.toString(),
      studentName: formatFullName(
        student.basicProfile?.firstName,
        student.basicProfile?.middleName,
        student.basicProfile?.lastName,
      ),
      admissionNumber: normalizeString(student.academicInfo?.admissionNumber),
      rollNumber: normalizeString(student.academicInfo?.rollNumber),
      className: normalizeString(student.academicInfo?.className),
      section: normalizeString(student.academicInfo?.section),
      academicYear: normalizeString(student.academicInfo?.academicYear),
    },
    summary: buildResultSummaryPayload(serializedResults),
    results: serializedResults,
  };
};

export const canViewExams = (user) =>
  user.role === ROLES.ADMIN ||
  user.role === ROLES.STUDENT ||
  (user.role === ROLES.STAFF &&
    (user.permissions ?? []).includes(PERMISSIONS.EXAMS_READ));
