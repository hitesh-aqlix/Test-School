import Staff from "../models/Staff.js";
import StaffAttendance from "../models/StaffAttendance.js";
import Student from "../models/Student.js";
import StudentAttendance from "../models/StudentAttendance.js";
import ApiError from "../utils/apiError.js";
import {
  serializeStaffAttendance,
  serializeStudentAttendance,
} from "../utils/attendanceSerializer.js";
import {
  ATTENDANCE_EXCEPTION_STATUSES,
  STAFF_ATTENDANCE_STATUSES,
  STUDENT_ATTENDANCE_STATUSES,
} from "../constants/attendance.js";

const MAX_PAGE_SIZE = 50;

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const formatFullName = (...parts) =>
  parts
    .filter(Boolean)
    .map((part) => `${part}`.trim())
    .filter(Boolean)
    .join(" ");

const parsePageOptions = (query = {}) => {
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

const buildDateContext = (value = new Date()) => {
  const parsedDate = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new ApiError(422, "Attendance date must be valid.");
  }

  const dateKey = parsedDate.toISOString().slice(0, 10);

  return {
    attendanceDate: new Date(`${dateKey}T00:00:00.000Z`),
    attendanceDateKey: dateKey,
    attendanceMonthKey: dateKey.slice(0, 7),
  };
};

const buildMonthContext = ({ month, year }) => {
  const now = new Date();
  const resolvedMonth = Math.min(
    Math.max(Number(month ?? now.getUTCMonth() + 1) || now.getUTCMonth() + 1, 1),
    12,
  );
  const resolvedYear = Math.max(
    Number(year ?? now.getUTCFullYear()) || now.getUTCFullYear(),
    2000,
  );
  const monthKey = `${resolvedYear}-${String(resolvedMonth).padStart(2, "0")}`;
  const lastDay = new Date(
    Date.UTC(resolvedYear, resolvedMonth, 0),
  ).getUTCDate();

  return {
    month: resolvedMonth,
    year: resolvedYear,
    monthKey,
    totalDays: lastDay,
  };
};

const normalizeStatus = (value, allowedValues) => {
  if (!value) {
    return "";
  }

  return allowedValues.includes(value) ? value : "";
};

const buildStudentSelfQuery = (user) => {
  const orConditions = [
    { user: user.id },
    { "portalAccess.email": user.email?.toLowerCase() },
    { "contactInfo.email": user.email?.toLowerCase() },
  ].filter((condition) =>
    Object.values(condition).every((value) => value !== undefined && value !== ""),
  );

  if (user.profile?.admissionNumber) {
    orConditions.push({
      "academicInfo.admissionNumber": user.profile.admissionNumber,
    });
  }

  return {
    schoolId: user.schoolId,
    $or: orConditions,
  };
};

const serializeStudentRosterItem = (student, attendanceRecord = null) => ({
  studentId: student._id.toString(),
  studentName: formatFullName(
    student.basicProfile?.firstName,
    student.basicProfile?.middleName,
    student.basicProfile?.lastName,
  ),
  admissionNumber: student.academicInfo?.admissionNumber ?? "",
  rollNumber: student.academicInfo?.rollNumber ?? "",
  className: student.academicInfo?.className ?? "",
  section: student.academicInfo?.section ?? "",
  academicYear: student.academicInfo?.academicYear ?? "",
  attendanceStatus: attendanceRecord?.attendanceStatus ?? "present",
  remarks: attendanceRecord?.remarks ?? "",
  isMarked: Boolean(attendanceRecord),
  attendanceRecordId: attendanceRecord?._id?.toString() ?? null,
  updatedAt: attendanceRecord?.updatedAt ?? null,
});

const serializeStaffRosterItem = (staff, attendanceRecord = null) => ({
  staffId: staff._id.toString(),
  staffName: formatFullName(
    staff.basicProfile?.firstName,
    staff.basicProfile?.middleName,
    staff.basicProfile?.lastName,
  ),
  employeeCode: staff.employmentInfo?.employeeCode ?? "",
  department: staff.employmentInfo?.department ?? "",
  designation: staff.employmentInfo?.designation ?? "",
  attendanceStatus: attendanceRecord?.attendanceStatus ?? "present",
  remarks: attendanceRecord?.remarks ?? "",
  isMarked: Boolean(attendanceRecord),
  attendanceRecordId: attendanceRecord?._id?.toString() ?? null,
  updatedAt: attendanceRecord?.updatedAt ?? null,
});

const buildAttendanceSummary = (records, totalTracked) => {
  const counts = records.reduce(
    (summary, record) => {
      summary.totalMarked += 1;
      summary[record.attendanceStatus] =
        (summary[record.attendanceStatus] ?? 0) + 1;
      return summary;
    },
    {
      totalMarked: 0,
    },
  );

  const presentEquivalent =
    (counts.present ?? 0) +
    (counts.late ?? 0) +
    (counts.excused ?? 0) +
    (counts.remote ?? 0);

  return {
    totalTracked,
    totalMarked: counts.totalMarked,
    present: counts.present ?? 0,
    absent: counts.absent ?? 0,
    late: counts.late ?? 0,
    excused: counts.excused ?? 0,
    leave: counts.leave ?? 0,
    halfDay: counts["half-day"] ?? 0,
    remote: counts.remote ?? 0,
    attendanceRate:
      counts.totalMarked > 0
        ? Number(((presentEquivalent / counts.totalMarked) * 100).toFixed(1))
        : 0,
    pendingCount: Math.max(totalTracked - counts.totalMarked, 0),
  };
};

const buildMonthlyAttendanceView = ({
  records,
  month,
  year,
  totalDays,
}) => {
  const recordByDay = new Map(
    records.map((record) => [
      Number(record.attendanceDateKey.slice(-2)),
      record,
    ]),
  );

  return Array.from({ length: totalDays }, (_value, index) => {
    const day = index + 1;
    const attendanceDateKey = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const record = recordByDay.get(day);

    return {
      day,
      attendanceDateKey,
      attendanceStatus: record?.attendanceStatus ?? null,
      remarks: record?.remarks ?? "",
      isMarked: Boolean(record),
    };
  });
};

const findStudentOrThrow = async ({ studentId, schoolId }) => {
  const student = await Student.findOne({
    _id: studentId,
    schoolId,
  }).lean();

  if (!student) {
    throw new ApiError(404, "Student record not found.");
  }

  return student;
};

const findStaffOrThrow = async ({ staffId, schoolId }) => {
  const staff = await Staff.findOne({
    _id: staffId,
    schoolId,
  }).lean();

  if (!staff) {
    throw new ApiError(404, "Staff record not found.");
  }

  return staff;
};

const getActiveStudentsForClass = async ({ schoolId, className, section }) => {
  if (!className || !section) {
    throw new ApiError(422, "Class name and section are required.");
  }

  return Student.find({
    schoolId,
    status: "active",
    studentStatus: { $ne: "inactive" },
    "academicInfo.className": className,
    "academicInfo.section": section,
  })
    .sort({
      "academicInfo.rollNumber": 1,
      "basicProfile.firstName": 1,
    })
    .lean();
};

const getActiveStaff = async ({ schoolId }) =>
  Staff.find({
    schoolId,
    status: "active",
  })
    .sort({
      "employmentInfo.employeeCode": 1,
      "basicProfile.firstName": 1,
    })
    .lean();

const buildStudentAttendanceListQuery = ({ schoolId, filters }) => {
  const query = {
    schoolId,
  };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { studentName: regex },
      { admissionNumber: regex },
      { rollNumber: regex },
      { className: regex },
      { section: regex },
    ];
  }

  if (filters.className) {
    query.className = filters.className;
  }

  if (filters.section) {
    query.section = filters.section;
  }

  if (filters.studentId) {
    query.student = filters.studentId;
  }

  if (filters.status) {
    query.attendanceStatus = filters.status;
  }

  if (filters.attendanceDateKey) {
    query.attendanceDateKey = filters.attendanceDateKey;
  } else if (filters.attendanceMonthKey) {
    query.attendanceMonthKey = filters.attendanceMonthKey;
  }

  return query;
};

const buildStaffAttendanceListQuery = ({ schoolId, filters }) => {
  const query = {
    schoolId,
  };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { staffName: regex },
      { employeeCode: regex },
      { department: regex },
      { designation: regex },
    ];
  }

  if (filters.staffId) {
    query.staff = filters.staffId;
  }

  if (filters.department) {
    query.department = filters.department;
  }

  if (filters.status) {
    query.attendanceStatus = filters.status;
  }

  if (filters.attendanceDateKey) {
    query.attendanceDateKey = filters.attendanceDateKey;
  } else if (filters.attendanceMonthKey) {
    query.attendanceMonthKey = filters.attendanceMonthKey;
  }

  return query;
};

export const getAttendanceDashboardSummary = async ({ query, user }) => {
  const dateContext = buildDateContext(query.date);
  const className = query.className?.trim() ?? "";
  const section = query.section?.trim() ?? "";

  const studentPopulationQuery = {
    schoolId: user.schoolId,
    status: "active",
    studentStatus: { $ne: "inactive" },
    ...(className ? { "academicInfo.className": className } : {}),
    ...(section ? { "academicInfo.section": section } : {}),
  };

  const studentAttendanceQuery = {
    schoolId: user.schoolId,
    attendanceDateKey: dateContext.attendanceDateKey,
    ...(className ? { className } : {}),
    ...(section ? { section } : {}),
  };

  const [trackedStudents, studentRecords, trackedStaff, staffRecords, absentStudents] =
    await Promise.all([
      Student.countDocuments(studentPopulationQuery),
      StudentAttendance.find(studentAttendanceQuery).lean(),
      Staff.countDocuments({
        schoolId: user.schoolId,
        status: "active",
      }),
      StaffAttendance.find({
        schoolId: user.schoolId,
        attendanceDateKey: dateContext.attendanceDateKey,
      }).lean(),
      StudentAttendance.find({
        ...studentAttendanceQuery,
        attendanceStatus: { $in: ATTENDANCE_EXCEPTION_STATUSES },
      })
        .sort({ className: 1, section: 1, rollNumber: 1 })
        .limit(8)
        .lean(),
    ]);

  return {
    date: dateContext.attendanceDateKey,
    filters: {
      className,
      section,
    },
    studentSummary: buildAttendanceSummary(studentRecords, trackedStudents),
    staffSummary: buildAttendanceSummary(staffRecords, trackedStaff),
    absentStudents: absentStudents.map(serializeStudentAttendance),
  };
};

export const getStudentAttendanceRegister = async ({ query, user }) => {
  const dateContext = buildDateContext(query.date);
  const className = query.className?.trim() ?? "";
  const section = query.section?.trim() ?? "";
  const students = await getActiveStudentsForClass({
    schoolId: user.schoolId,
    className,
    section,
  });

  const attendanceRecords = await StudentAttendance.find({
    schoolId: user.schoolId,
    attendanceDateKey: dateContext.attendanceDateKey,
    className,
    section,
  }).lean();

  const attendanceByStudentId = new Map(
    attendanceRecords.map((record) => [record.student.toString(), record]),
  );

  const roster = students.map((student) =>
    serializeStudentRosterItem(student, attendanceByStudentId.get(student._id.toString())),
  );

  return {
    date: dateContext.attendanceDateKey,
    className,
    section,
    roster,
    summary: buildAttendanceSummary(attendanceRecords, students.length),
  };
};

export const markStudentAttendanceRegister = async ({ input, user }) => {
  const dateContext = buildDateContext(input.date);
  const className = input.className?.trim() ?? "";
  const section = input.section?.trim() ?? "";
  const entries = Array.isArray(input.entries) ? input.entries : [];

  if (entries.length === 0) {
    throw new ApiError(422, "At least one student attendance entry is required.");
  }

  const students = await getActiveStudentsForClass({
    schoolId: user.schoolId,
    className,
    section,
  });
  const studentById = new Map(
    students.map((student) => [student._id.toString(), student]),
  );

  const operations = entries.map((entry) => {
    const student = studentById.get(entry.studentId);

    if (!student) {
      throw new ApiError(404, "One or more students are unavailable for this class register.");
    }

    const attendanceStatus = normalizeStatus(
      entry.attendanceStatus,
      STUDENT_ATTENDANCE_STATUSES,
    );

    if (!attendanceStatus) {
      throw new ApiError(422, "Student attendance status is invalid.");
    }

    return {
      updateOne: {
        filter: {
          schoolId: user.schoolId,
          student: student._id,
          attendanceDateKey: dateContext.attendanceDateKey,
        },
        update: {
          $set: {
            schoolId: user.schoolId,
            student: student._id,
            attendanceDate: dateContext.attendanceDate,
            attendanceDateKey: dateContext.attendanceDateKey,
            attendanceMonthKey: dateContext.attendanceMonthKey,
            attendanceStatus,
            studentName: formatFullName(
              student.basicProfile?.firstName,
              student.basicProfile?.middleName,
              student.basicProfile?.lastName,
            ),
            admissionNumber: student.academicInfo?.admissionNumber ?? "",
            rollNumber: student.academicInfo?.rollNumber ?? "",
            className: student.academicInfo?.className ?? className,
            section: student.academicInfo?.section ?? section,
            academicYear: student.academicInfo?.academicYear ?? "",
            remarks: entry.remarks?.trim() ?? "",
            source: "manual",
            markedBy: user.id,
            updatedBy: user.id,
          },
        },
        upsert: true,
      },
    };
  });

  await StudentAttendance.bulkWrite(operations, { ordered: false });

  return getStudentAttendanceRegister({
    query: {
      date: dateContext.attendanceDateKey,
      className,
      section,
    },
    user,
  });
};

export const listStudentAttendanceRecords = async ({ query, user }) => {
  const filters = {
    search: query.search?.trim() ?? "",
    className: query.className?.trim() ?? "",
    section: query.section?.trim() ?? "",
    studentId: query.studentId?.trim() ?? "",
    status: normalizeStatus(query.status?.trim(), STUDENT_ATTENDANCE_STATUSES),
    attendanceDateKey: query.date ? buildDateContext(query.date).attendanceDateKey : "",
    attendanceMonthKey:
      query.month || query.year ? buildMonthContext(query).monthKey : "",
  };
  const { page, limit, skip } = parsePageOptions(query);
  const listQuery = buildStudentAttendanceListQuery({
    schoolId: user.schoolId,
    filters,
  });

  const [records, total] = await Promise.all([
    StudentAttendance.find(listQuery)
      .sort({ attendanceDate: -1, className: 1, rollNumber: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StudentAttendance.countDocuments(listQuery),
  ]);

  return {
    records: records.map(serializeStudentAttendance),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      filters,
    },
  };
};

export const getStudentAttendanceHistory = async ({ studentId, query, user }) => {
  const student = await findStudentOrThrow({
    studentId,
    schoolId: user.schoolId,
  });
  const monthContext = buildMonthContext(query);

  const [monthlyRecords, recentRecords] = await Promise.all([
    StudentAttendance.find({
      schoolId: user.schoolId,
      student: student._id,
      attendanceMonthKey: monthContext.monthKey,
    })
      .sort({ attendanceDate: 1 })
      .lean(),
    StudentAttendance.find({
      schoolId: user.schoolId,
      student: student._id,
    })
      .sort({ attendanceDate: -1 })
      .limit(20)
      .lean(),
  ]);

  return {
    student: {
      id: student._id.toString(),
      studentName: formatFullName(
        student.basicProfile?.firstName,
        student.basicProfile?.middleName,
        student.basicProfile?.lastName,
      ),
      admissionNumber: student.academicInfo?.admissionNumber ?? "",
      rollNumber: student.academicInfo?.rollNumber ?? "",
      className: student.academicInfo?.className ?? "",
      section: student.academicInfo?.section ?? "",
      academicYear: student.academicInfo?.academicYear ?? "",
    },
    summary: buildAttendanceSummary(monthlyRecords, monthlyRecords.length),
    month: monthContext.month,
    year: monthContext.year,
    monthlyView: buildMonthlyAttendanceView({
      records: monthlyRecords,
      month: monthContext.month,
      year: monthContext.year,
      totalDays: monthContext.totalDays,
    }),
    recentRecords: recentRecords.map(serializeStudentAttendance),
  };
};

export const getMyStudentAttendance = async ({ query, user }) => {
  const student = await Student.findOne(buildStudentSelfQuery(user)).lean();

  if (!student) {
    throw new ApiError(404, "No student profile is linked to the current account.");
  }

  return getStudentAttendanceHistory({
    studentId: student._id.toString(),
    query,
    user,
  });
};

export const getAbsentStudentList = async ({ query, user }) => {
  const dateContext = buildDateContext(query.date);
  const className = query.className?.trim() ?? "";
  const section = query.section?.trim() ?? "";

  const records = await StudentAttendance.find({
    schoolId: user.schoolId,
    attendanceDateKey: dateContext.attendanceDateKey,
    attendanceStatus: { $in: ATTENDANCE_EXCEPTION_STATUSES },
    ...(className ? { className } : {}),
    ...(section ? { section } : {}),
  })
    .sort({ className: 1, section: 1, rollNumber: 1 })
    .lean();

  return {
    date: dateContext.attendanceDateKey,
    records: records.map(serializeStudentAttendance),
  };
};

export const getStaffAttendanceRegister = async ({ query, user }) => {
  const dateContext = buildDateContext(query.date);
  const staffMembers = await getActiveStaff({
    schoolId: user.schoolId,
  });
  const attendanceRecords = await StaffAttendance.find({
    schoolId: user.schoolId,
    attendanceDateKey: dateContext.attendanceDateKey,
  }).lean();

  const attendanceByStaffId = new Map(
    attendanceRecords.map((record) => [record.staff.toString(), record]),
  );

  const roster = staffMembers.map((staff) =>
    serializeStaffRosterItem(staff, attendanceByStaffId.get(staff._id.toString())),
  );

  return {
    date: dateContext.attendanceDateKey,
    roster,
    summary: buildAttendanceSummary(attendanceRecords, staffMembers.length),
  };
};

export const markStaffAttendanceRegister = async ({ input, user }) => {
  const dateContext = buildDateContext(input.date);
  const entries = Array.isArray(input.entries) ? input.entries : [];

  if (entries.length === 0) {
    throw new ApiError(422, "At least one staff attendance entry is required.");
  }

  const staffMembers = await getActiveStaff({
    schoolId: user.schoolId,
  });
  const staffById = new Map(
    staffMembers.map((staff) => [staff._id.toString(), staff]),
  );

  const operations = entries.map((entry) => {
    const staff = staffById.get(entry.staffId);

    if (!staff) {
      throw new ApiError(404, "One or more staff records are unavailable.");
    }

    const attendanceStatus = normalizeStatus(
      entry.attendanceStatus,
      STAFF_ATTENDANCE_STATUSES,
    );

    if (!attendanceStatus) {
      throw new ApiError(422, "Staff attendance status is invalid.");
    }

    return {
      updateOne: {
        filter: {
          schoolId: user.schoolId,
          staff: staff._id,
          attendanceDateKey: dateContext.attendanceDateKey,
        },
        update: {
          $set: {
            schoolId: user.schoolId,
            staff: staff._id,
            attendanceDate: dateContext.attendanceDate,
            attendanceDateKey: dateContext.attendanceDateKey,
            attendanceMonthKey: dateContext.attendanceMonthKey,
            attendanceStatus,
            staffName: formatFullName(
              staff.basicProfile?.firstName,
              staff.basicProfile?.middleName,
              staff.basicProfile?.lastName,
            ),
            employeeCode: staff.employmentInfo?.employeeCode ?? "",
            department: staff.employmentInfo?.department ?? "",
            designation: staff.employmentInfo?.designation ?? "",
            remarks: entry.remarks?.trim() ?? "",
            source: "manual",
            markedBy: user.id,
            updatedBy: user.id,
          },
        },
        upsert: true,
      },
    };
  });

  await StaffAttendance.bulkWrite(operations, { ordered: false });

  return getStaffAttendanceRegister({
    query: {
      date: dateContext.attendanceDateKey,
    },
    user,
  });
};

export const listStaffAttendanceRecords = async ({ query, user }) => {
  const filters = {
    search: query.search?.trim() ?? "",
    staffId: query.staffId?.trim() ?? "",
    department: query.department?.trim() ?? "",
    status: normalizeStatus(query.status?.trim(), STAFF_ATTENDANCE_STATUSES),
    attendanceDateKey: query.date ? buildDateContext(query.date).attendanceDateKey : "",
    attendanceMonthKey:
      query.month || query.year ? buildMonthContext(query).monthKey : "",
  };
  const { page, limit, skip } = parsePageOptions(query);
  const listQuery = buildStaffAttendanceListQuery({
    schoolId: user.schoolId,
    filters,
  });

  const [records, total] = await Promise.all([
    StaffAttendance.find(listQuery)
      .sort({ attendanceDate: -1, employeeCode: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StaffAttendance.countDocuments(listQuery),
  ]);

  return {
    records: records.map(serializeStaffAttendance),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      filters,
    },
  };
};

export const getStaffAttendanceHistory = async ({ staffId, query, user }) => {
  const staff = await findStaffOrThrow({
    staffId,
    schoolId: user.schoolId,
  });
  const monthContext = buildMonthContext(query);

  const [monthlyRecords, recentRecords] = await Promise.all([
    StaffAttendance.find({
      schoolId: user.schoolId,
      staff: staff._id,
      attendanceMonthKey: monthContext.monthKey,
    })
      .sort({ attendanceDate: 1 })
      .lean(),
    StaffAttendance.find({
      schoolId: user.schoolId,
      staff: staff._id,
    })
      .sort({ attendanceDate: -1 })
      .limit(20)
      .lean(),
  ]);

  return {
    staff: {
      id: staff._id.toString(),
      staffName: formatFullName(
        staff.basicProfile?.firstName,
        staff.basicProfile?.middleName,
        staff.basicProfile?.lastName,
      ),
      employeeCode: staff.employmentInfo?.employeeCode ?? "",
      department: staff.employmentInfo?.department ?? "",
      designation: staff.employmentInfo?.designation ?? "",
    },
    summary: buildAttendanceSummary(monthlyRecords, monthlyRecords.length),
    month: monthContext.month,
    year: monthContext.year,
    monthlyView: buildMonthlyAttendanceView({
      records: monthlyRecords,
      month: monthContext.month,
      year: monthContext.year,
      totalDays: monthContext.totalDays,
    }),
    recentRecords: recentRecords.map(serializeStaffAttendance),
  };
};
