const normalizeObjectId = (value) => {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    return value;
  }

  if (value._id) {
    return value._id.toString();
  }

  return value.toString ? value.toString() : null;
};

export const serializeStudentAttendance = (record) => {
  const source = record.toObject ? record.toObject() : record;

  return {
    id: source._id.toString(),
    studentId: normalizeObjectId(source.student),
    schoolId: source.schoolId,
    attendanceDate: source.attendanceDate,
    attendanceDateKey: source.attendanceDateKey,
    attendanceMonthKey: source.attendanceMonthKey,
    attendanceStatus: source.attendanceStatus,
    studentName: source.studentName,
    admissionNumber: source.admissionNumber,
    rollNumber: source.rollNumber,
    className: source.className,
    section: source.section,
    academicYear: source.academicYear ?? "",
    remarks: source.remarks ?? "",
    source: source.source ?? "manual",
    markedBy: normalizeObjectId(source.markedBy),
    updatedBy: normalizeObjectId(source.updatedBy),
    createdAt: source.createdAt,
    updatedAt: source.updatedAt,
  };
};

export const serializeStaffAttendance = (record) => {
  const source = record.toObject ? record.toObject() : record;

  return {
    id: source._id.toString(),
    staffId: normalizeObjectId(source.staff),
    schoolId: source.schoolId,
    attendanceDate: source.attendanceDate,
    attendanceDateKey: source.attendanceDateKey,
    attendanceMonthKey: source.attendanceMonthKey,
    attendanceStatus: source.attendanceStatus,
    staffName: source.staffName,
    employeeCode: source.employeeCode,
    department: source.department ?? "",
    designation: source.designation ?? "",
    remarks: source.remarks ?? "",
    source: source.source ?? "manual",
    markedBy: normalizeObjectId(source.markedBy),
    updatedBy: normalizeObjectId(source.updatedBy),
    createdAt: source.createdAt,
    updatedAt: source.updatedAt,
  };
};
