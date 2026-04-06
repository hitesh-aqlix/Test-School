import { ROLES } from "../constants/roles.js";

const jsonClone = (value) => JSON.parse(JSON.stringify(value));

const buildAudienceSummary = (audience = {}) => {
  if (audience.scope === "all") {
    return "All users";
  }

  if (audience.scope === "roles") {
    return `Roles: ${(audience.roles ?? []).join(", ") || "None"}`;
  }

  if (audience.scope === "students") {
    return `${audience.studentIds?.length ?? 0} selected students`;
  }

  if (audience.scope === "staff") {
    return `${audience.staffIds?.length ?? 0} selected staff members`;
  }

  return `${audience.roles?.length ?? 0} roles, ${audience.studentIds?.length ?? 0} students, ${audience.staffIds?.length ?? 0} staff`;
};

export const serializeAnnouncement = (record) => {
  const normalizedRecord = jsonClone(record);
  const { _id, __v, ...rest } = normalizedRecord;

  return {
    id: _id,
    title: rest.title,
    summary: rest.summary,
    audienceSummary: buildAudienceSummary(rest.audience),
    isPublished: rest.status === "published",
    ...rest,
  };
};

export const serializeNotificationDelivery = (record) => {
  const normalizedRecord = jsonClone(record);
  const { _id, __v, ...rest } = normalizedRecord;

  return {
    id: _id,
    title: rest.notificationSnapshot?.title,
    summary: rest.notificationSnapshot?.summary,
    content: rest.notificationSnapshot?.content,
    category: rest.notificationSnapshot?.category,
    priority: rest.notificationSnapshot?.priority,
    showOnDashboard: Boolean(rest.notificationSnapshot?.showOnDashboard),
    publishedAt: rest.notificationSnapshot?.publishedAt ?? null,
    expiresAt: rest.notificationSnapshot?.expiresAt ?? null,
    isAdminRecipient: rest.recipientRole === ROLES.ADMIN,
    ...rest,
  };
};
