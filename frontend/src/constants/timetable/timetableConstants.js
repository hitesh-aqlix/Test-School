export const timetableStatusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const dayOptions = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
  { value: "saturday", label: "Saturday" },
  { value: "sunday", label: "Sunday" },
];

export const dayLabelMap = dayOptions.reduce(
  (map, option) => ({
    ...map,
    [option.value]: option.label,
  }),
  {},
);

export const defaultPeriodFilters = {
  search: "",
  status: "active",
  academicYear: "",
};

export const defaultClassTimetableFilters = {
  search: "",
  status: "active",
  academicYear: "",
  className: "",
  section: "",
  teacherName: "",
  teacherEmployeeCode: "",
};

export const defaultTeacherTimetableFilters = {
  status: "active",
  academicYear: "",
  className: "",
  section: "",
  teacherName: "",
  teacherEmployeeCode: "",
  dayOfWeek: "",
};

export const createInitialPeriodFormValues = () => ({
  academicYear: "",
  periodName: "",
  periodCode: "",
  orderIndex: "",
  startTime: "",
  endTime: "",
  applicableDays: dayOptions.map((option) => option.value),
  isBreak: false,
  description: "",
  status: "active",
});

export const createEmptyWeeklySlot = (dayOfWeek = "monday") => ({
  id: `${dayOfWeek}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  dayOfWeek,
  periodMaster: "",
  periodName: "",
  periodCode: "",
  periodOrder: "",
  startTime: "",
  endTime: "",
  subjectName: "",
  subjectCode: "",
  teacherName: "",
  teacherEmployeeCode: "",
  roomLabel: "",
  isBreak: false,
  remarks: "",
});

export const createInitialClassTimetableFormValues = () => ({
  academicYear: "",
  className: "",
  section: "",
  effectiveFrom: "",
  effectiveTo: "",
  roomLabel: "",
  notes: "",
  status: "active",
  weeklySlots: dayOptions
    .slice(0, 6)
    .map((option) => createEmptyWeeklySlot(option.value)),
});
