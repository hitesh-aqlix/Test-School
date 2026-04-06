import { formatDate } from "../../utils/formatting";

export const studentAttendanceStatusOptions = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "late", label: "Late" },
  { value: "excused", label: "Excused" },
  { value: "half-day", label: "Half Day" },
  { value: "leave", label: "Leave" },
];

export const staffAttendanceStatusOptions = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "late", label: "Late" },
  { value: "half-day", label: "Half Day" },
  { value: "leave", label: "Leave" },
  { value: "remote", label: "Remote" },
];

export const getTodayKey = () => new Date().toISOString().slice(0, 10);

export const getCurrentMonthYear = () => {
  const now = new Date();

  return {
    month: now.getUTCMonth() + 1,
    year: now.getUTCFullYear(),
  };
};

const { month: currentMonth, year: currentYear } = getCurrentMonthYear();

export const defaultAttendanceDashboardFilters = {
  date: getTodayKey(),
  className: "",
  section: "",
};

export const defaultStudentRegisterFilters = {
  date: getTodayKey(),
  className: "",
  section: "",
};

export const defaultStaffRegisterFilters = {
  date: getTodayKey(),
};

export const defaultStudentRecordFilters = {
  search: "",
  date: getTodayKey(),
  className: "",
  section: "",
  status: "",
};

export const defaultStaffRecordFilters = {
  search: "",
  date: getTodayKey(),
  department: "",
  status: "",
};

export const defaultAbsentFilters = {
  date: getTodayKey(),
  className: "",
  section: "",
};

export const defaultAttendanceHistoryFilters = {
  month: currentMonth,
  year: currentYear,
};

export const monthOptions = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

export const buildYearOptions = (centerYear = currentYear) =>
  Array.from({ length: 5 }, (_value, index) => centerYear - 2 + index);

export const createPaginatedState = (filters) => ({
  list: [],
  status: "idle",
  error: null,
  filters,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
});

export const formatAttendanceStatusLabel = (value = "") =>
  value
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export const formatAttendanceDateLabel = (value) =>
  formatDate(value, "Not available");
