import Student from "../models/Student.js";
import Staff from "../models/Staff.js";
import StudentAttendance from "../models/StudentAttendance.js";
import StaffAttendance from "../models/StaffAttendance.js";
import FeePayment from "../models/FeePayment.js";
import StudentFeeAssignment from "../models/StudentFeeAssignment.js";
import StudentExamResult from "../models/StudentExamResult.js";
import ExamSchedule from "../models/ExamSchedule.js";
import StudentTransportAssignment from "../models/StudentTransportAssignment.js";
import TransportRoute from "../models/TransportRoute.js";
import ApiError from "../utils/apiError.js";

const MAX_PAGE_SIZE = 100;

const normalizeDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const normalizeString = (value) => {
  return typeof value === "string" ? value.trim() : "";
};

const normalizeNumber = (value, fallback = 1) => {
  const num = Number(value);
  return Number.isNaN(num) || num < 1 ? fallback : Math.min(num, MAX_PAGE_SIZE);
};

const buildPaginationMeta = (skip, limit, total) => ({
  page: Math.floor(skip / limit) + 1,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});

const buildDateRangeQuery = (startDate, endDate) => {
  const query = {};
  const start = normalizeDate(startDate);
  const end = normalizeDate(endDate);

  if (start) {
    query.$gte = start;
  }
  if (end) {
    const nextDay = new Date(end);
    nextDay.setDate(nextDay.getDate() + 1);
    query.$lt = nextDay;
  }

  return Object.keys(query).length > 0 ? query : null;
};

export const getStudentSummaryReport = async ({
  query: {
    class: classFilter = "",
    section: sectionFilter = "",
    page = 1,
    limit = 50,
  } = {},
  user,
}) => {
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    throw new ApiError(403, "Unauthorized to access reports");
  }

  const skip = (normalizeNumber(page, 1) - 1) * normalizeNumber(limit, 50);
  const dbLimit = normalizeNumber(limit, 50);

  const matchQuery = {};
  if (normalizeString(classFilter)) {
    matchQuery.class = normalizeString(classFilter);
  }
  if (normalizeString(sectionFilter)) {
    matchQuery.section = normalizeString(sectionFilter);
  }

  const total = await Student.countDocuments(matchQuery);
  const students = await Student.find(matchQuery)
    .select("enrollmentNumber firstName lastName class section dob gender email phone")
    .skip(skip)
    .limit(dbLimit)
    .lean();

  const report = students.map((student) => ({
    enrollmentNumber: student.enrollmentNumber,
    name: `${student.firstName} ${student.lastName}`,
    class: student.class,
    section: student.section,
    dateOfBirth: student.dob,
    gender: student.gender,
    email: student.email,
    phone: student.phone,
  }));

  return {
    report,
    summary: {
      totalStudents: total,
      filters: {
        class: classFilter || null,
        section: sectionFilter || null,
      },
    },
    metadata: {
      generatedAt: new Date(),
      ...buildPaginationMeta(skip, dbLimit, total),
    },
  };
};

export const getStaffSummaryReport = async ({
  query: {
    department: deptFilter = "",
    page = 1,
    limit = 50,
  } = {},
  user,
}) => {
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    throw new ApiError(403, "Unauthorized to access reports");
  }

  const skip = (normalizeNumber(page, 1) - 1) * normalizeNumber(limit, 50);
  const dbLimit = normalizeNumber(limit, 50);

  const matchQuery = {};
  if (normalizeString(deptFilter)) {
    matchQuery.department = normalizeString(deptFilter);
  }

  const total = await Staff.countDocuments(matchQuery);
  const staffList = await Staff.find(matchQuery)
    .select("employeeId firstName lastName department designation email phone dateOfJoining")
    .skip(skip)
    .limit(dbLimit)
    .lean();

  const report = staffList.map((staff) => ({
    employeeId: staff.employeeId,
    name: `${staff.firstName} ${staff.lastName}`,
    department: staff.department,
    designation: staff.designation,
    email: staff.email,
    phone: staff.phone,
    dateOfJoining: staff.dateOfJoining,
  }));

  return {
    report,
    summary: {
      totalStaff: total,
      filters: {
        department: deptFilter || null,
      },
    },
    metadata: {
      generatedAt: new Date(),
      ...buildPaginationMeta(skip, dbLimit, total),
    },
  };
};

export const getAttendanceSummaryReport = async ({
  query: {
    startDate = "",
    endDate = "",
    class: classFilter = "",
    attendanceType = "student",
    page = 1,
    limit = 50,
  } = {},
  user,
}) => {
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    throw new ApiError(403, "Unauthorized to access reports");
  }

  const skip = (normalizeNumber(page, 1) - 1) * normalizeNumber(limit, 50);
  const dbLimit = normalizeNumber(limit, 50);

  const dateQuery = buildDateRangeQuery(startDate, endDate);
  const matchQuery = {};

  if (dateQuery) {
    matchQuery.date = dateQuery;
  }
  if (normalizeString(classFilter)) {
    matchQuery.class = normalizeString(classFilter);
  }

  const Model = attendanceType === "staff" ? StaffAttendance : StudentAttendance;
  const total = await Model.countDocuments(matchQuery);

  const attendance = await Model.find(matchQuery)
    .select("enrollmentNumber/employeeId date status class")
    .skip(skip)
    .limit(dbLimit)
    .lean();

  const report = attendance.map((record) => ({
    id: record.enrollmentNumber || record.employeeId,
    date: record.date,
    status: record.status,
    class: record.class,
  }));

  // Calculate summary stats
  const totalRecords = report.length;
  const presentCount = report.filter((r) => r.status === "present").length;
  const absentCount = report.filter((r) => r.status === "absent").length;

  return {
    report,
    summary: {
      totalRecords,
      presentCount,
      absentCount,
      presentPercentage: totalRecords > 0 ? ((presentCount / totalRecords) * 100).toFixed(2) : 0,
      filters: {
        startDate: startDate || null,
        endDate: endDate || null,
        class: classFilter || null,
        attendanceType,
      },
    },
    metadata: {
      generatedAt: new Date(),
      ...buildPaginationMeta(skip, dbLimit, total),
    },
  };
};

export const getFeeSummaryReport = async ({
  query: {
    startDate = "",
    endDate = "",
    class: classFilter = "",
    paymentStatus = "",
    page = 1,
    limit = 50,
  } = {},
  user,
}) => {
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    throw new ApiError(403, "Unauthorized to access reports");
  }

  const skip = (normalizeNumber(page, 1) - 1) * normalizeNumber(limit, 50);
  const dbLimit = normalizeNumber(limit, 50);

  const matchQuery = {};
  const dateQuery = buildDateRangeQuery(startDate, endDate);

  if (dateQuery) {
    matchQuery.paymentDate = dateQuery;
  }
  if (normalizeString(classFilter)) {
    matchQuery.class = normalizeString(classFilter);
  }
  if (normalizeString(paymentStatus)) {
    matchQuery.status = normalizeString(paymentStatus);
  }

  const total = await FeePayment.countDocuments(matchQuery);
  const payments = await FeePayment.find(matchQuery)
    .select("studentId enrollmentNumber amount status paymentDate class")
    .skip(skip)
    .limit(dbLimit)
    .lean();

  const report = payments.map((payment) => ({
    enrollmentNumber: payment.enrollmentNumber,
    amount: payment.amount,
    status: payment.status,
    paymentDate: payment.paymentDate,
    class: payment.class,
  }));

  // Calculate summary stats
  const totalAmount = report.reduce((sum, r) => sum + (r.amount || 0), 0);
  const paidCount = report.filter((r) => r.status === "paid").length;
  const pendingCount = report.filter((r) => r.status === "pending").length;

  return {
    report,
    summary: {
      totalPayments: total,
      totalAmount,
      paidCount,
      pendingCount,
      pendingAmount: report
        .filter((r) => r.status === "pending")
        .reduce((sum, r) => sum + (r.amount || 0), 0),
      filters: {
        startDate: startDate || null,
        endDate: endDate || null,
        class: classFilter || null,
        paymentStatus: paymentStatus || null,
      },
    },
    metadata: {
      generatedAt: new Date(),
      ...buildPaginationMeta(skip, dbLimit, total),
    },
  };
};

export const getExamSummaryReport = async ({
  query: {
    examId = "",
    class: classFilter = "",
    page = 1,
    limit = 50,
  } = {},
  user,
}) => {
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    throw new ApiError(403, "Unauthorized to access reports");
  }

  const skip = (normalizeNumber(page, 1) - 1) * normalizeNumber(limit, 50);
  const dbLimit = normalizeNumber(limit, 50);

  const matchQuery = {};
  if (normalizeString(examId)) {
    matchQuery.examId = normalizeString(examId);
  }
  if (normalizeString(classFilter)) {
    matchQuery.class = normalizeString(classFilter);
  }

  const total = await StudentExamResult.countDocuments(matchQuery);
  const results = await StudentExamResult.find(matchQuery)
    .select("enrollmentNumber examName subject marksObtained totalMarks class")
    .skip(skip)
    .limit(dbLimit)
    .lean();

  const report = results.map((result) => ({
    enrollmentNumber: result.enrollmentNumber,
    examName: result.examName,
    subject: result.subject,
    marksObtained: result.marksObtained,
    totalMarks: result.totalMarks,
    percentage: result.totalMarks ? ((result.marksObtained / result.totalMarks) * 100).toFixed(2) : 0,
    class: result.class,
  }));

  // Calculate summary stats
  const avgPercentage =
    report.length > 0
      ? (
          report.reduce((sum, r) => sum + parseFloat(r.percentage || 0), 0) / report.length
        ).toFixed(2)
      : 0;

  return {
    report,
    summary: {
      totalResults: total,
      averagePercentage: avgPercentage,
      filters: {
        examId: examId || null,
        class: classFilter || null,
      },
    },
    metadata: {
      generatedAt: new Date(),
      ...buildPaginationMeta(skip, dbLimit, total),
    },
  };
};

export const getTransportSummaryReport = async ({
  query: {
    route: routeFilter = "",
    class: classFilter = "",
    page = 1,
    limit = 50,
  } = {},
  user,
}) => {
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    throw new ApiError(403, "Unauthorized to access reports");
  }

  const skip = (normalizeNumber(page, 1) - 1) * normalizeNumber(limit, 50);
  const dbLimit = normalizeNumber(limit, 50);

  const matchQuery = {};
  if (normalizeString(routeFilter)) {
    matchQuery.routeId = normalizeString(routeFilter);
  }
  if (normalizeString(classFilter)) {
    matchQuery.class = normalizeString(classFilter);
  }

  const total = await StudentTransportAssignment.countDocuments(matchQuery);
  const assignments = await StudentTransportAssignment.find(matchQuery)
    .select("enrollmentNumber firstName lastName route status class")
    .skip(skip)
    .limit(dbLimit)
    .lean();

  const report = assignments.map((assignment) => ({
    enrollmentNumber: assignment.enrollmentNumber,
    name: `${assignment.firstName} ${assignment.lastName}`,
    route: assignment.route,
    status: assignment.status,
    class: assignment.class,
  }));

  // Calculate summary stats
  const activeCount = report.filter((r) => r.status === "active").length;
  const inactiveCount = report.filter((r) => r.status === "inactive").length;

  return {
    report,
    summary: {
      totalAssignments: total,
      activeCount,
      inactiveCount,
      filters: {
        route: routeFilter || null,
        class: classFilter || null,
      },
    },
    metadata: {
      generatedAt: new Date(),
      ...buildPaginationMeta(skip, dbLimit, total),
    },
  };
};
