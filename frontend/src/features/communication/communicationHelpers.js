import {
  initialAnnouncementFormValues,
} from "../../constants/communication/communicationConstants";

export const createCollectionState = (filters) => ({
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

export const mapAnnouncementToFormValues = (record) => ({
  title: record?.title ?? "",
  summary: record?.summary ?? "",
  content: record?.content ?? "",
  category: record?.category ?? "announcement",
  priority: record?.priority ?? "normal",
  status: record?.status ?? "draft",
  showOnDashboard: record?.showOnDashboard ?? true,
  publishAt: record?.publishAt?.slice?.(0, 16) ?? "",
  expiresAt: record?.expiresAt?.slice?.(0, 16) ?? "",
  audience: {
    scope: record?.audience?.scope ?? "all",
    roles: record?.audience?.roles ?? [],
    studentIds: record?.audience?.studentIds ?? [],
    staffIds: record?.audience?.staffIds ?? [],
  },
  audienceTargets: {
    students: record?.audienceTargets?.students ?? [],
    staff: record?.audienceTargets?.staff ?? [],
  },
  channels: {
    inApp: record?.channels?.inApp ?? true,
    email: record?.channels?.email ?? false,
    sms: record?.channels?.sms ?? false,
    whatsapp: record?.channels?.whatsapp ?? false,
  },
});

export const buildAnnouncementPayload = (values) => ({
  title: values.title,
  summary: values.summary,
  content: values.content,
  category: values.category,
  priority: values.priority,
  status: values.status,
  showOnDashboard: values.showOnDashboard,
  publishAt: values.publishAt || null,
  expiresAt: values.expiresAt || null,
  audience: {
    scope: values.audience.scope,
    roles: values.audience.roles,
    studentIds: values.audience.studentIds,
    staffIds: values.audience.staffIds,
  },
  channels: values.channels,
});

export const validateAnnouncementForm = (values) => {
  const errors = {};

  if (!values.title.trim()) {
    errors.title = "Title is required.";
  }

  if (!values.content.trim()) {
    errors.content = "Content is required.";
  }

  if (
    values.publishAt &&
    values.expiresAt &&
    new Date(values.publishAt) > new Date(values.expiresAt)
  ) {
    errors.expiresAt = "Expiry must be later than the publish date.";
  }

  if (values.audience.scope === "roles" && values.audience.roles.length === 0) {
    errors.audienceRoles = "Select at least one role.";
  }

  if (
    values.audience.scope === "students" &&
    values.audience.studentIds.length === 0
  ) {
    errors.audienceStudents = "Select at least one student.";
  }

  if (values.audience.scope === "staff" && values.audience.staffIds.length === 0) {
    errors.audienceStaff = "Select at least one staff member.";
  }

  if (
    values.audience.scope === "mixed" &&
    values.audience.roles.length === 0 &&
    values.audience.studentIds.length === 0 &&
    values.audience.staffIds.length === 0
  ) {
    errors.audienceMixed = "Select at least one role, student, or staff member.";
  }

  return errors;
};

export const createInitialAnnouncementFormValues = () =>
  structuredClone(initialAnnouncementFormValues);

export const createSummaryState = () => ({
  data: null,
  status: "idle",
  error: null,
});
