export const communicationCategoryOptions = [
  { value: "", label: "All categories" },
  { value: "announcement", label: "Announcement" },
  { value: "notification", label: "Notification" },
  { value: "circular", label: "Circular" },
  { value: "alert", label: "Alert" },
  { value: "reminder", label: "Reminder" },
];

export const communicationPriorityOptions = [
  { value: "", label: "All priorities" },
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

export const communicationStatusOptions = [
  { value: "", label: "All statuses" },
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

export const communicationAudienceScopeOptions = [
  { value: "all", label: "All users" },
  { value: "roles", label: "Roles only" },
  { value: "students", label: "Selected students" },
  { value: "staff", label: "Selected staff" },
  { value: "mixed", label: "Mixed audience" },
];

export const notificationReadOptions = [
  { value: "", label: "All" },
  { value: "false", label: "Unread" },
  { value: "true", label: "Read" },
];

export const audienceRoleOptions = [
  { value: "admin", label: "School Admin" },
  { value: "staff", label: "Staff" },
  { value: "student", label: "Student" },
];

export const defaultAnnouncementFilters = {
  search: "",
  status: "",
  category: "",
  priority: "",
  scope: "",
};

export const defaultNotificationFilters = {
  search: "",
  category: "",
  isRead: "",
};

export const initialAnnouncementFormValues = {
  title: "",
  summary: "",
  content: "",
  category: "announcement",
  priority: "normal",
  status: "draft",
  showOnDashboard: true,
  publishAt: "",
  expiresAt: "",
  audience: {
    scope: "all",
    roles: [],
    studentIds: [],
    staffIds: [],
  },
  audienceTargets: {
    students: [],
    staff: [],
  },
  channels: {
    inApp: true,
    email: false,
    sms: false,
    whatsapp: false,
  },
};
