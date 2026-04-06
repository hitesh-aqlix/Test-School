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

const normalizeDate = (value) => {
  if (!value) {
    return null;
  }

  return value instanceof Date ? value.toISOString() : value;
};

export const serializeExamSchedule = (record) => {
  const source = record.toObject ? record.toObject() : record;
  const subjectSchedules = (source.subjectSchedules ?? []).map((subject) => ({
    id: normalizeObjectId(subject._id),
    subjectName: subject.subjectName,
    subjectCode: subject.subjectCode ?? "",
    examDate: normalizeDate(subject.examDate),
    startTime: subject.startTime ?? "",
    endTime: subject.endTime ?? "",
    maxMarks: Number(subject.maxMarks ?? 0),
    passMarks: Number(subject.passMarks ?? 0),
    teacherName: subject.teacherName ?? "",
    teacherEmployeeCode: subject.teacherEmployeeCode ?? "",
    roomLabel: subject.roomLabel ?? "",
    remarks: subject.remarks ?? "",
  }));
  const teacherDirectory = subjectSchedules.reduce((directory, subject) => {
    const teacherKey =
      `${subject.teacherEmployeeCode}`.trim().toLowerCase() ||
      `${subject.teacherName}`.trim().toLowerCase();

    if (!teacherKey) {
      return directory;
    }

    if (!directory.some((teacher) => teacher.teacherKey === teacherKey)) {
      directory.push({
        teacherKey,
        teacherName: subject.teacherName,
        teacherEmployeeCode: subject.teacherEmployeeCode,
      });
    }

    return directory;
  }, []);

  return {
    id: source._id.toString(),
    schoolId: source.schoolId,
    examTypeName: source.examTypeName,
    examTypeCode: source.examTypeCode ?? "",
    examName: source.examName,
    academicYear: source.academicYear,
    className: source.className,
    section: source.section,
    startDate: normalizeDate(source.startDate),
    endDate: normalizeDate(source.endDate),
    subjectSchedules,
    subjectCount: Number(source.subjectCount ?? subjectSchedules.length),
    totalMaxMarks: Number(source.totalMaxMarks ?? 0),
    notes: source.notes ?? "",
    status: source.status,
    teacherDirectory,
    createdBy: normalizeObjectId(source.createdBy),
    updatedBy: normalizeObjectId(source.updatedBy),
    deactivatedAt: normalizeDate(source.deactivatedAt),
    deactivatedBy: normalizeObjectId(source.deactivatedBy),
    createdAt: normalizeDate(source.createdAt),
    updatedAt: normalizeDate(source.updatedAt),
  };
};

export const serializeStudentExamResult = (record) => {
  const source = record.toObject ? record.toObject() : record;
  const subjectResults = (source.subjectResults ?? []).map((subject) => ({
    id: normalizeObjectId(subject._id),
    subjectName: subject.subjectName,
    subjectCode: subject.subjectCode ?? "",
    maxMarks: Number(subject.maxMarks ?? 0),
    passMarks: Number(subject.passMarks ?? 0),
    obtainedMarks:
      subject.obtainedMarks === null || subject.obtainedMarks === undefined
        ? null
        : Number(subject.obtainedMarks),
    attendanceStatus: subject.attendanceStatus ?? "present",
    resultStatus: subject.resultStatus ?? "pending",
    grade: subject.grade ?? "",
    remarks: subject.remarks ?? "",
  }));

  return {
    id: source._id.toString(),
    examScheduleId: normalizeObjectId(source.examSchedule),
    studentId: normalizeObjectId(source.student),
    schoolId: source.schoolId,
    academicYear: source.academicYear,
    className: source.className,
    section: source.section,
    examTypeName: source.examTypeName,
    examName: source.examName,
    student: {
      studentName: source.studentSnapshot?.studentName ?? "",
      admissionNumber: source.studentSnapshot?.admissionNumber ?? "",
      rollNumber: source.studentSnapshot?.rollNumber ?? "",
      className: source.studentSnapshot?.className ?? source.className ?? "",
      section: source.studentSnapshot?.section ?? source.section ?? "",
    },
    subjectResults,
    subjectCount: Number(source.subjectCount ?? subjectResults.length),
    totalMaxMarks: Number(source.totalMaxMarks ?? 0),
    totalObtainedMarks: Number(source.totalObtainedMarks ?? 0),
    percentage: Number(source.percentage ?? 0),
    passCount: Number(source.passCount ?? 0),
    failCount: Number(source.failCount ?? 0),
    absentCount: Number(source.absentCount ?? 0),
    overallResult: source.overallResult ?? "incomplete",
    rank: source.rank ?? null,
    remarks: source.remarks ?? "",
    status: source.status ?? "draft",
    enteredBy: normalizeObjectId(source.enteredBy),
    updatedBy: normalizeObjectId(source.updatedBy),
    publishedAt: normalizeDate(source.publishedAt),
    publishedBy: normalizeObjectId(source.publishedBy),
    createdAt: normalizeDate(source.createdAt),
    updatedAt: normalizeDate(source.updatedAt),
  };
};
