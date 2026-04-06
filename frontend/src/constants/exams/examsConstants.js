export const examScheduleStatusOptions = [
  { value: "draft", label: "Draft" },
  { value: "scheduled", label: "Scheduled" },
  { value: "published", label: "Published" },
  { value: "completed", label: "Completed" },
  { value: "inactive", label: "Inactive" },
];

export const examResultStatusOptions = [
  { value: "draft", label: "Draft" },
  { value: "finalized", label: "Finalized" },
  { value: "published", label: "Published" },
];

export const subjectAttendanceOptions = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "exempt", label: "Exempt" },
];

export const defaultExamScheduleFilters = {
  search: "",
  status: "",
  academicYear: "",
  className: "",
  section: "",
  examTypeName: "",
};

export const defaultClassResultFilters = {
  search: "",
  scheduleId: "",
  academicYear: "",
  className: "",
  section: "",
  examName: "",
  status: "",
};

export const createEmptyExamSubject = () => ({
  id: `subject-${Date.now()}-${Math.random().toString(16).slice(2)}`,
  subjectName: "",
  subjectCode: "",
  examDate: "",
  startTime: "",
  endTime: "",
  maxMarks: "100",
  passMarks: "35",
  teacherName: "",
  teacherEmployeeCode: "",
  roomLabel: "",
  remarks: "",
});

export const initialExamScheduleFormValues = {
  examTypeName: "",
  examTypeCode: "",
  examName: "",
  academicYear: "",
  className: "",
  section: "",
  startDate: "",
  endDate: "",
  notes: "",
  status: "draft",
  subjectSchedules: [createEmptyExamSubject()],
};
