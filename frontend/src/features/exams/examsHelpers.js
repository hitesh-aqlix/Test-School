import {
  createEmptyExamSubject,
  initialExamScheduleFormValues,
} from "../../constants/exams/examsConstants";

export const createPaginatedBucket = (filters) => ({
  list: [],
  selectedRecord: null,
  listStatus: "idle",
  detailStatus: "idle",
  mutationStatus: "idle",
  error: null,
  filters: { ...filters },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
});

export const syncRecord = (bucket, record) => {
  const existingIndex = bucket.list.findIndex((item) => item.id === record.id);

  if (existingIndex >= 0) {
    bucket.list[existingIndex] = record;
  } else {
    bucket.list = [record, ...bucket.list];
    bucket.pagination.total += 1;
    bucket.pagination.totalPages = Math.max(
      Math.ceil(bucket.pagination.total / bucket.pagination.limit),
      1,
    );
  }

  if (bucket.selectedRecord?.id === record.id) {
    bucket.selectedRecord = record;
  }
};

export const applyPaginatedPayload = (bucket, payload) => {
  bucket.list = payload.records;
  bucket.pagination = {
    ...bucket.pagination,
    page: payload.meta.page,
    limit: payload.meta.limit,
    total: payload.meta.total,
    totalPages: payload.meta.totalPages,
  };
};

export const mapExamScheduleToFormValues = (record) => ({
  examTypeName: record.examTypeName ?? "",
  examTypeCode: record.examTypeCode ?? "",
  examName: record.examName ?? "",
  academicYear: record.academicYear ?? "",
  className: record.className ?? "",
  section: record.section ?? "",
  startDate: record.startDate?.slice?.(0, 10) ?? "",
  endDate: record.endDate?.slice?.(0, 10) ?? "",
  notes: record.notes ?? "",
  status: record.status ?? "draft",
  subjectSchedules:
    record.subjectSchedules?.map((subject) => ({
      id: subject.id ?? createEmptyExamSubject().id,
      subjectName: subject.subjectName ?? "",
      subjectCode: subject.subjectCode ?? "",
      examDate: subject.examDate?.slice?.(0, 10) ?? "",
      startTime: subject.startTime ?? "",
      endTime: subject.endTime ?? "",
      maxMarks: `${subject.maxMarks ?? ""}`,
      passMarks: `${subject.passMarks ?? ""}`,
      teacherName: subject.teacherName ?? "",
      teacherEmployeeCode: subject.teacherEmployeeCode ?? "",
      roomLabel: subject.roomLabel ?? "",
      remarks: subject.remarks ?? "",
    })) ?? [createEmptyExamSubject()],
});

export const buildExamSchedulePayload = (values) => ({
  examTypeName: values.examTypeName,
  examTypeCode: values.examTypeCode,
  examName: values.examName,
  academicYear: values.academicYear,
  className: values.className,
  section: values.section,
  startDate: values.startDate || null,
  endDate: values.endDate || null,
  notes: values.notes,
  status: values.status,
  subjectSchedules: values.subjectSchedules.map((subject) => ({
    subjectName: subject.subjectName,
    subjectCode: subject.subjectCode,
    examDate: subject.examDate,
    startTime: subject.startTime,
    endTime: subject.endTime,
    maxMarks: Number(subject.maxMarks || 0),
    passMarks: Number(subject.passMarks || 0),
    teacherName: subject.teacherName,
    teacherEmployeeCode: subject.teacherEmployeeCode,
    roomLabel: subject.roomLabel,
    remarks: subject.remarks,
  })),
});

export const validateExamScheduleForm = (values) => {
  const errors = {};

  if (!values.examTypeName.trim()) {
    errors.examTypeName = "Exam type is required.";
  }
  if (!values.examName.trim()) {
    errors.examName = "Exam name is required.";
  }
  if (!values.academicYear.trim()) {
    errors.academicYear = "Academic year is required.";
  }
  if (!values.className.trim()) {
    errors.className = "Class is required.";
  }
  if (!values.section.trim()) {
    errors.section = "Section is required.";
  }
  if (values.subjectSchedules.length === 0) {
    errors.subjectSchedules = "At least one subject schedule is required.";
  }

  values.subjectSchedules.forEach((subject, index) => {
    if (!subject.subjectName.trim()) {
      errors[`subjectSchedules.${index}.subjectName`] = "Subject name is required.";
    }
    if (!subject.examDate) {
      errors[`subjectSchedules.${index}.examDate`] = "Exam date is required.";
    }
    if (!subject.maxMarks || Number(subject.maxMarks) <= 0) {
      errors[`subjectSchedules.${index}.maxMarks`] =
        "Max marks must be greater than zero.";
    }
    if (
      subject.passMarks &&
      Number(subject.passMarks) > Number(subject.maxMarks || 0)
    ) {
      errors[`subjectSchedules.${index}.passMarks`] =
        "Pass marks cannot exceed max marks.";
    }
  });

  return errors;
};

export const createInitialExamScheduleFormValues = () =>
  structuredClone(initialExamScheduleFormValues);

export const formatPercentage = (value) =>
  value === null || value === undefined ? "0%" : `${Number(value).toFixed(2)}%`;
