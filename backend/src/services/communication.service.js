import Announcement from "../models/Announcement.js";
import NotificationDelivery from "../models/NotificationDelivery.js";
import Staff from "../models/Staff.js";
import Student from "../models/Student.js";
import User from "../models/User.js";
import { PERMISSIONS } from "../constants/permissions.js";
import { ROLES, isSchoolAdminRole } from "../constants/roles.js";
import ApiError from "../utils/apiError.js";
import {
  serializeAnnouncement,
  serializeNotificationDelivery,
} from "../utils/communicationSerializer.js";

const MAX_PAGE_SIZE = 50;
const NOTIFICATION_PREVIEW_LIMIT = 6;
const DASHBOARD_ALERT_LIMIT = 4;

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseListOptions = (query = {}) => {
  const page = Math.max(Number(query.page ?? 1) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit ?? 10) || 10, 1),
    MAX_PAGE_SIZE,
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const normalizeString = (value) => `${value ?? ""}`.trim();

const normalizeStringArray = (values = []) =>
  [...new Set(values.map((value) => `${value}`.trim()).filter(Boolean))];

const normalizeMongoIdArray = (values = []) =>
  [
    ...new Set(
      values
        .map((value) => `${value ?? ""}`.trim())
        .filter((value) => /^[0-9a-fA-F]{24}$/.test(value)),
    ),
  ];

const normalizeBoolean = (value, fallback = false) =>
  typeof value === "boolean" ? value : fallback;

const normalizeDate = (value, fallback = null) => {
  if (!value) {
    return fallback;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date;
};

const hasPermission = (user, permission) =>
  isSchoolAdminRole(user.role) ||
  (user.permissions ?? []).includes(permission) ||
  (user.permissions ?? []).includes("*");

const canCreateAnnouncements = (user) =>
  isSchoolAdminRole(user.role) ||
  (user.role === ROLES.STAFF &&
    hasPermission(user, PERMISSIONS.COMMUNICATION_CREATE));

const canManageAnnouncements = (user) =>
  isSchoolAdminRole(user.role) ||
  (user.role === ROLES.STAFF &&
    hasPermission(user, PERMISSIONS.COMMUNICATION_MANAGE));

const isPublishedAndLive = (announcement) => {
  if (announcement.status !== "published") {
    return false;
  }

  const now = new Date();
  const publishAt = announcement.publishAt ? new Date(announcement.publishAt) : null;
  const expiresAt = announcement.expiresAt ? new Date(announcement.expiresAt) : null;

  if (publishAt && publishAt > now) {
    return false;
  }

  if (expiresAt && expiresAt < now) {
    return false;
  }

  return true;
};

const buildStudentSelfQuery = (user) => {
  const orConditions = [
    { user: user.id },
    { "portalAccess.email": user.email?.toLowerCase() },
    { "contactInfo.email": user.email?.toLowerCase() },
  ].filter((condition) =>
    Object.values(condition).every((value) => value !== undefined && value !== ""),
  );

  if (user.profile?.admissionNumber) {
    orConditions.push({
      "academicInfo.admissionNumber": user.profile.admissionNumber,
    });
  }

  return {
    schoolId: user.schoolId,
    $or: orConditions,
  };
};

const buildStaffSelfQuery = (user) => {
  const orConditions = [
    { user: user.id },
    { "contactInfo.email": user.email?.toLowerCase() },
  ].filter((condition) =>
    Object.values(condition).every((value) => value !== undefined && value !== ""),
  );

  if (user.profile?.employeeCode) {
    orConditions.push({
      "employmentInfo.employeeCode": user.profile.employeeCode,
    });
  }

  return {
    schoolId: user.schoolId,
    $or: orConditions,
  };
};

const resolveAudienceIdentity = async (user) => {
  if (user.role === ROLES.STUDENT) {
    const student = await Student.findOne(buildStudentSelfQuery(user))
      .select("_id")
      .lean();

    return {
      studentId: student?._id ? `${student._id}` : null,
      staffId: null,
    };
  }

  if (user.role === ROLES.STAFF) {
    const staff = await Staff.findOne(buildStaffSelfQuery(user))
      .select("_id")
      .lean();

    return {
      studentId: null,
      staffId: staff?._id ? `${staff._id}` : null,
    };
  }

  return {
    studentId: null,
    staffId: null,
  };
};

const announcementMatchesAudience = ({ announcement, user, audienceIdentity }) => {
  const audience = announcement.audience ?? {};
  const scope = audience.scope ?? "all";
  const roles = (audience.roles ?? []).map((value) => `${value}`);
  const studentIds = (audience.studentIds ?? []).map((value) => `${value}`);
  const staffIds = (audience.staffIds ?? []).map((value) => `${value}`);

  if (scope === "all") {
    return true;
  }

  if (scope === "roles") {
    return roles.includes(user.role);
  }

  if (scope === "students") {
    return Boolean(
      user.role === ROLES.STUDENT &&
        audienceIdentity.studentId &&
        studentIds.includes(audienceIdentity.studentId),
    );
  }

  if (scope === "staff") {
    return Boolean(
      user.role === ROLES.STAFF &&
        audienceIdentity.staffId &&
        staffIds.includes(audienceIdentity.staffId),
    );
  }

  return (
    roles.includes(user.role) ||
    (user.role === ROLES.STUDENT &&
      audienceIdentity.studentId &&
      studentIds.includes(audienceIdentity.studentId)) ||
    (user.role === ROLES.STAFF &&
      audienceIdentity.staffId &&
      staffIds.includes(audienceIdentity.staffId))
  );
};

const canUserViewAnnouncement = ({ announcement, user, audienceIdentity }) => {
  if (isSchoolAdminRole(user.role)) {
    return true;
  }

  const isAuthor = `${announcement.createdBy ?? ""}` === user.id;

  if (isAuthor && canCreateAnnouncements(user)) {
    return true;
  }

  if (!isPublishedAndLive(announcement)) {
    return false;
  }

  return announcementMatchesAudience({
    announcement,
    user,
    audienceIdentity,
  });
};

const assertAnnouncementCreateAccess = (user) => {
  if (!canCreateAnnouncements(user)) {
    throw new ApiError(
      403,
      "You do not have permission to create announcements.",
    );
  }
};

const assertAnnouncementManageAccess = (user, announcement) => {
  if (isSchoolAdminRole(user.role) || canManageAnnouncements(user)) {
    return;
  }

  if (
    user.role === ROLES.STAFF &&
    canCreateAnnouncements(user) &&
    `${announcement.createdBy ?? ""}` === user.id
  ) {
    return;
  }

  throw new ApiError(
    403,
    "You do not have permission to update this announcement.",
  );
};

const normalizeAudience = (audience = {}) => {
  const scope = normalizeString(audience.scope) || "all";
  const normalized = {
    scope,
    roles: normalizeStringArray(audience.roles),
    studentIds: normalizeMongoIdArray(audience.studentIds),
    staffIds: normalizeMongoIdArray(audience.staffIds),
  };

  if (scope === "all") {
    return {
      scope,
      roles: [],
      studentIds: [],
      staffIds: [],
    };
  }

  if (scope === "roles" && normalized.roles.length === 0) {
    throw new ApiError(400, "Select at least one role for role-based delivery.");
  }

  if (scope === "students" && normalized.studentIds.length === 0) {
    throw new ApiError(400, "Select at least one student recipient.");
  }

  if (scope === "staff" && normalized.staffIds.length === 0) {
    throw new ApiError(400, "Select at least one staff recipient.");
  }

  if (
    scope === "mixed" &&
    normalized.roles.length === 0 &&
    normalized.studentIds.length === 0 &&
    normalized.staffIds.length === 0
  ) {
    throw new ApiError(400, "Select at least one mixed audience target.");
  }

  return normalized;
};

const normalizeChannels = (channels = {}) => ({
  inApp: channels.inApp !== false,
  email: normalizeBoolean(channels.email),
  sms: normalizeBoolean(channels.sms),
  whatsapp: normalizeBoolean(channels.whatsapp),
});

const buildAnnouncementPayload = ({
  input,
  user,
  currentAnnouncement = null,
}) => {
  const title = normalizeString(input.title ?? currentAnnouncement?.title);
  const content = normalizeString(input.content ?? currentAnnouncement?.content);
  const summary = normalizeString(input.summary ?? currentAnnouncement?.summary);
  const category =
    normalizeString(input.category ?? currentAnnouncement?.category) ||
    "announcement";
  const priority =
    normalizeString(input.priority ?? currentAnnouncement?.priority) || "normal";
  const status =
    normalizeString(input.status ?? currentAnnouncement?.status) || "draft";
  const audience = normalizeAudience(
    currentAnnouncement
      ? {
          ...(currentAnnouncement.audience ?? {}),
          ...(input.audience ?? {}),
        }
      : input.audience,
  );
  const channels = normalizeChannels({
    ...(currentAnnouncement?.channels ?? {}),
    ...(input.channels ?? {}),
  });
  const showOnDashboard =
    typeof input.showOnDashboard === "boolean"
      ? input.showOnDashboard
      : currentAnnouncement?.showOnDashboard ?? true;
  const publishAt = normalizeDate(
    input.publishAt ?? currentAnnouncement?.publishAt ?? null,
    null,
  );
  const expiresAt = normalizeDate(
    input.expiresAt ?? currentAnnouncement?.expiresAt ?? null,
    null,
  );
  const now = new Date();

  if (!title) {
    throw new ApiError(400, "Announcement title is required.");
  }

  if (!content) {
    throw new ApiError(400, "Announcement content is required.");
  }

  if (publishAt && expiresAt && publishAt > expiresAt) {
    throw new ApiError(
      400,
      "Expiry date must be later than the publish date.",
    );
  }

  const payload = {
    schoolId: user.schoolId,
    title,
    summary,
    content,
    category,
    priority,
    audience,
    channels,
    showOnDashboard,
    status,
    publishAt,
    expiresAt,
    updatedBy: user.id,
  };

  if (!currentAnnouncement) {
    payload.createdBy = user.id;
  }

  if (status === "published") {
    payload.publishedAt =
      currentAnnouncement?.publishedAt ??
      (publishAt && publishAt > now ? publishAt : now);
    payload.publishedBy = currentAnnouncement?.publishedBy ?? user.id;
    payload.archivedAt = null;
    payload.archivedBy = null;
  }

  if (status === "archived") {
    payload.archivedAt = currentAnnouncement?.archivedAt ?? now;
    payload.archivedBy = currentAnnouncement?.archivedBy ?? user.id;
  }

  if (status !== "archived") {
    payload.archivedAt = null;
    payload.archivedBy = null;
  }

  return payload;
};

const buildAnnouncementQuery = (user, filters = {}) => {
  const query = {
    schoolId: user.schoolId,
  };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { title: regex },
      { summary: regex },
      { content: regex },
    ];
  }

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.category) {
    query.category = filters.category;
  }

  if (filters.priority) {
    query.priority = filters.priority;
  }

  if (filters.scope) {
    query["audience.scope"] = filters.scope;
  }

  return query;
};

const resolveUsersByEmail = async ({ schoolId, role, emails = [] }) => {
  const uniqueEmails = [...new Set(emails.map((value) => value.toLowerCase()))];

  if (uniqueEmails.length === 0) {
    return [];
  }

  return User.find({
    schoolId,
    role,
    status: "active",
    email: {
      $in: uniqueEmails,
    },
  })
    .select("_id role email")
    .lean();
};

const addRecipient = (recipientMap, payload) => {
  const key = `${payload.recipientUserId}`;
  const existing = recipientMap.get(key) ?? {
    recipientUserId: `${payload.recipientUserId}`,
    recipientRole: payload.recipientRole,
    recipientStudentId: null,
    recipientStaffId: null,
  };

  if (payload.recipientStudentId) {
    existing.recipientStudentId = `${payload.recipientStudentId}`;
  }

  if (payload.recipientStaffId) {
    existing.recipientStaffId = `${payload.recipientStaffId}`;
  }

  existing.recipientRole = payload.recipientRole ?? existing.recipientRole;
  recipientMap.set(key, existing);
};

const resolveStudentRecipients = async ({ schoolId, studentIds = [] }) => {
  if (studentIds.length === 0) {
    return [];
  }

  const students = await Student.find({
    schoolId,
    _id: {
      $in: studentIds,
    },
    status: "active",
  })
    .select("user portalAccess.email contactInfo.email")
    .lean();

  const directUserIds = students
    .map((student) => student.user && `${student.user}`)
    .filter(Boolean);
  const fallbackEmails = students
    .map(
      (student) =>
        student.portalAccess?.email?.toLowerCase() ||
        student.contactInfo?.email?.toLowerCase(),
    )
    .filter(Boolean);

  const [directUsers, emailUsers] = await Promise.all([
    directUserIds.length > 0
      ? User.find({
          schoolId,
          role: ROLES.STUDENT,
          status: "active",
          _id: {
            $in: directUserIds,
          },
        })
          .select("_id role email")
          .lean()
      : [],
    resolveUsersByEmail({
      schoolId,
      role: ROLES.STUDENT,
      emails: fallbackEmails,
    }),
  ]);

  const usersById = new Map(
    [...directUsers, ...emailUsers].map((user) => [`${user._id}`, user]),
  );
  const usersByEmail = new Map(
    [...directUsers, ...emailUsers]
      .filter((user) => user.email)
      .map((user) => [user.email.toLowerCase(), user]),
  );

  return students
    .map((student) => {
      const linkedUser =
        (student.user && usersById.get(`${student.user}`)) ||
        usersByEmail.get(
          student.portalAccess?.email?.toLowerCase() ||
            student.contactInfo?.email?.toLowerCase(),
        );

      if (!linkedUser) {
        return null;
      }

      return {
        recipientUserId: `${linkedUser._id}`,
        recipientRole: ROLES.STUDENT,
        recipientStudentId: `${student._id}`,
        recipientStaffId: null,
      };
    })
    .filter(Boolean);
};

const resolveStaffRecipients = async ({ schoolId, staffIds = [] }) => {
  if (staffIds.length === 0) {
    return [];
  }

  const staffMembers = await Staff.find({
    schoolId,
    _id: {
      $in: staffIds,
    },
    status: "active",
  })
    .select("user contactInfo.email")
    .lean();

  const directUserIds = staffMembers
    .map((staff) => staff.user && `${staff.user}`)
    .filter(Boolean);
  const fallbackEmails = staffMembers
    .map((staff) => staff.contactInfo?.email?.toLowerCase())
    .filter(Boolean);

  const [directUsers, emailUsers] = await Promise.all([
    directUserIds.length > 0
      ? User.find({
          schoolId,
          role: ROLES.STAFF,
          status: "active",
          _id: {
            $in: directUserIds,
          },
        })
          .select("_id role email")
          .lean()
      : [],
    resolveUsersByEmail({
      schoolId,
      role: ROLES.STAFF,
      emails: fallbackEmails,
    }),
  ]);

  const usersById = new Map(
    [...directUsers, ...emailUsers].map((user) => [`${user._id}`, user]),
  );
  const usersByEmail = new Map(
    [...directUsers, ...emailUsers]
      .filter((user) => user.email)
      .map((user) => [user.email.toLowerCase(), user]),
  );

  return staffMembers
    .map((staff) => {
      const linkedUser =
        (staff.user && usersById.get(`${staff.user}`)) ||
        usersByEmail.get(staff.contactInfo?.email?.toLowerCase());

      if (!linkedUser) {
        return null;
      }

      return {
        recipientUserId: `${linkedUser._id}`,
        recipientRole: ROLES.STAFF,
        recipientStudentId: null,
        recipientStaffId: `${staff._id}`,
      };
    })
    .filter(Boolean);
};

const resolveAnnouncementRecipients = async (announcement) => {
  const recipientMap = new Map();
  const audience = announcement.audience ?? {};

  if (audience.scope === "all") {
    const users = await User.find({
      schoolId: announcement.schoolId,
      status: "active",
    })
      .select("_id role")
      .lean();

    users.forEach((user) =>
      addRecipient(recipientMap, {
        recipientUserId: user._id,
        recipientRole: user.role,
      }),
    );

    return [...recipientMap.values()];
  }

  if (audience.scope === "roles" || audience.scope === "mixed") {
    const roles = normalizeStringArray(audience.roles);

    if (roles.length > 0) {
      const users = await User.find({
        schoolId: announcement.schoolId,
        status: "active",
        role: {
          $in: roles,
        },
      })
        .select("_id role")
        .lean();

      users.forEach((user) =>
        addRecipient(recipientMap, {
          recipientUserId: user._id,
          recipientRole: user.role,
        }),
      );
    }
  }

  if (audience.scope === "students" || audience.scope === "mixed") {
    const studentRecipients = await resolveStudentRecipients({
      schoolId: announcement.schoolId,
      studentIds: normalizeMongoIdArray(audience.studentIds),
    });

    studentRecipients.forEach((recipient) => addRecipient(recipientMap, recipient));
  }

  if (audience.scope === "staff" || audience.scope === "mixed") {
    const staffRecipients = await resolveStaffRecipients({
      schoolId: announcement.schoolId,
      staffIds: normalizeMongoIdArray(audience.staffIds),
    });

    staffRecipients.forEach((recipient) => addRecipient(recipientMap, recipient));
  }

  return [...recipientMap.values()];
};

const buildNotificationSnapshot = (announcement) => ({
  title: announcement.title,
  summary: announcement.summary ?? "",
  content: announcement.content,
  category: announcement.category,
  priority: announcement.priority,
  showOnDashboard: Boolean(announcement.showOnDashboard),
  publishedAt: announcement.publishedAt ?? null,
  expiresAt: announcement.expiresAt ?? null,
});

const buildChannelSnapshot = (announcement) => ({
  inApp: announcement.channels?.inApp !== false,
  email: Boolean(announcement.channels?.email),
  sms: Boolean(announcement.channels?.sms),
  whatsapp: Boolean(announcement.channels?.whatsapp),
});

const syncAnnouncementDeliveries = async (announcement) => {
  if (announcement.status !== "published") {
    await NotificationDelivery.updateMany(
      {
        schoolId: announcement.schoolId,
        announcementId: announcement._id,
      },
      {
        $set: {
          status: "archived",
        },
      },
    );
    return;
  }

  const recipients = await resolveAnnouncementRecipients(announcement);
  const snapshot = buildNotificationSnapshot(announcement);
  const channelSnapshot = buildChannelSnapshot(announcement);

  if (recipients.length === 0) {
    await NotificationDelivery.updateMany(
      {
        schoolId: announcement.schoolId,
        announcementId: announcement._id,
      },
      {
        $set: {
          status: "archived",
        },
      },
    );
    return;
  }

  await Promise.all(
    recipients.map((recipient) =>
      NotificationDelivery.updateOne(
        {
          schoolId: announcement.schoolId,
          announcementId: announcement._id,
          recipientUserId: recipient.recipientUserId,
        },
        {
          $set: {
            recipientRole: recipient.recipientRole,
            recipientStudentId: recipient.recipientStudentId,
            recipientStaffId: recipient.recipientStaffId,
            notificationSnapshot: snapshot,
            channelSnapshot,
            status: "active",
          },
          $setOnInsert: {
            deliveredAt: new Date(),
            isRead: false,
            readAt: null,
          },
        },
        {
          upsert: true,
        },
      ),
    ),
  );

  await NotificationDelivery.updateMany(
    {
      schoolId: announcement.schoolId,
      announcementId: announcement._id,
      recipientUserId: {
        $nin: recipients.map((recipient) => recipient.recipientUserId),
      },
    },
    {
      $set: {
        status: "archived",
      },
    },
  );
};

const findAnnouncementOrThrow = async ({ announcementId, schoolId }) => {
  const announcement = await Announcement.findOne({
    _id: announcementId,
    schoolId,
  }).lean();

  if (!announcement) {
    throw new ApiError(404, "Announcement not found.");
  }

  return announcement;
};

const buildAnnouncementDetail = async (announcement) => {
  const [students, staffMembers, deliveryStats] = await Promise.all([
    announcement.audience?.studentIds?.length
      ? Student.find({
          _id: {
            $in: announcement.audience.studentIds,
          },
          schoolId: announcement.schoolId,
        })
          .select(
            "basicProfile.firstName basicProfile.lastName academicInfo.admissionNumber academicInfo.className academicInfo.section",
          )
          .lean()
      : [],
    announcement.audience?.staffIds?.length
      ? Staff.find({
          _id: {
            $in: announcement.audience.staffIds,
          },
          schoolId: announcement.schoolId,
        })
          .select(
            "basicProfile.firstName basicProfile.lastName employmentInfo.employeeCode employmentInfo.department employmentInfo.designation",
          )
          .lean()
      : [],
    NotificationDelivery.aggregate([
      {
        $match: {
          schoolId: announcement.schoolId,
          announcementId: announcement._id,
        },
      },
      {
        $group: {
          _id: null,
          total: {
            $sum: 1,
          },
          readCount: {
            $sum: {
              $cond: ["$isRead", 1, 0],
            },
          },
          unreadCount: {
            $sum: {
              $cond: ["$isRead", 0, 1],
            },
          },
        },
      },
    ]),
  ]);

  return {
    ...serializeAnnouncement(announcement),
    audienceTargets: {
      students: students.map((student) => ({
        id: `${student._id}`,
        label: `${student.basicProfile?.firstName ?? ""} ${student.basicProfile?.lastName ?? ""}`.trim(),
        admissionNumber: student.academicInfo?.admissionNumber ?? "",
        className: student.academicInfo?.className ?? "",
        section: student.academicInfo?.section ?? "",
      })),
      staff: staffMembers.map((staffMember) => ({
        id: `${staffMember._id}`,
        label: `${staffMember.basicProfile?.firstName ?? ""} ${staffMember.basicProfile?.lastName ?? ""}`.trim(),
        employeeCode: staffMember.employmentInfo?.employeeCode ?? "",
        department: staffMember.employmentInfo?.department ?? "",
        designation: staffMember.employmentInfo?.designation ?? "",
      })),
    },
    deliverySummary: {
      total: deliveryStats[0]?.total ?? 0,
      readCount: deliveryStats[0]?.readCount ?? 0,
      unreadCount: deliveryStats[0]?.unreadCount ?? 0,
    },
  };
};

export const listAnnouncements = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
    category: normalizeString(query.category),
    priority: normalizeString(query.priority),
    scope: normalizeString(query.scope),
  };
  const { page, limit, skip } = parseListOptions(query);
  const announcementQuery = buildAnnouncementQuery(user, filters);
  const audienceIdentity = await resolveAudienceIdentity(user);
  const announcements = await Announcement.find(announcementQuery)
    .sort({ createdAt: -1 })
    .lean();

  const visibleAnnouncements = announcements.filter((announcement) =>
    canUserViewAnnouncement({
      announcement,
      user,
      audienceIdentity,
    }),
  );

  const paginated = visibleAnnouncements.slice(skip, skip + limit);

  return {
    records: paginated.map(serializeAnnouncement),
    meta: {
      page,
      limit,
      total: visibleAnnouncements.length,
      totalPages: Math.ceil(visibleAnnouncements.length / limit) || 1,
      filters,
    },
  };
};

export const getAnnouncementById = async ({ announcementId, user }) => {
  const announcement = await findAnnouncementOrThrow({
    announcementId,
    schoolId: user.schoolId,
  });
  const audienceIdentity = await resolveAudienceIdentity(user);

  if (
    !canUserViewAnnouncement({
      announcement,
      user,
      audienceIdentity,
    })
  ) {
    throw new ApiError(403, "You do not have access to this announcement.");
  }

  return buildAnnouncementDetail(announcement);
};

export const createAnnouncement = async ({ input, user }) => {
  assertAnnouncementCreateAccess(user);
  const payload = buildAnnouncementPayload({ input, user });
  const announcement = await Announcement.create(payload);
  const persistedAnnouncement = await Announcement.findById(announcement._id).lean();

  await syncAnnouncementDeliveries(persistedAnnouncement);
  return buildAnnouncementDetail(persistedAnnouncement);
};

export const updateAnnouncement = async ({ announcementId, input, user }) => {
  const currentAnnouncement = await findAnnouncementOrThrow({
    announcementId,
    schoolId: user.schoolId,
  });

  assertAnnouncementManageAccess(user, currentAnnouncement);

  const payload = buildAnnouncementPayload({
    input,
    user,
    currentAnnouncement,
  });

  await Announcement.updateOne(
    {
      _id: announcementId,
      schoolId: user.schoolId,
    },
    payload,
  );

  const updatedAnnouncement = await Announcement.findById(announcementId).lean();
  await syncAnnouncementDeliveries(updatedAnnouncement);
  return buildAnnouncementDetail(updatedAnnouncement);
};

export const updateAnnouncementStatus = async ({
  announcementId,
  input,
  user,
}) =>
  updateAnnouncement({
    announcementId,
    input: {
      status: input.status,
    },
    user,
  });

export const deactivateAnnouncement = async ({ announcementId, user }) =>
  updateAnnouncement({
    announcementId,
    input: {
      status: "archived",
    },
    user,
  });

export const listMyNotifications = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    category: normalizeString(query.category),
    isRead:
      query.isRead === undefined || query.isRead === ""
        ? ""
        : `${query.isRead}` === "true"
          ? "true"
          : "false",
  };
  const { page, limit, skip } = parseListOptions(query);
  const notificationQuery = {
    schoolId: user.schoolId,
    recipientUserId: user.id,
    status: "active",
  };

  if (filters.category) {
    notificationQuery["notificationSnapshot.category"] = filters.category;
  }

  if (filters.isRead) {
    notificationQuery.isRead = filters.isRead === "true";
  }

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    notificationQuery.$or = [
      { "notificationSnapshot.title": regex },
      { "notificationSnapshot.summary": regex },
      { "notificationSnapshot.content": regex },
    ];
  }

  const [records, total] = await Promise.all([
    NotificationDelivery.find(notificationQuery)
      .sort({ isRead: 1, deliveredAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    NotificationDelivery.countDocuments(notificationQuery),
  ]);

  return {
    records: records.map(serializeNotificationDelivery),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      filters,
    },
  };
};

export const getMyNotificationById = async ({ notificationId, user }) => {
  const record = await NotificationDelivery.findOne({
    _id: notificationId,
    schoolId: user.schoolId,
    recipientUserId: user.id,
    status: "active",
  }).lean();

  if (!record) {
    throw new ApiError(404, "Notification not found.");
  }

  return serializeNotificationDelivery(record);
};

export const markMyNotificationAsRead = async ({ notificationId, user }) => {
  const record = await NotificationDelivery.findOneAndUpdate(
    {
      _id: notificationId,
      schoolId: user.schoolId,
      recipientUserId: user.id,
      status: "active",
    },
    {
      isRead: true,
      readAt: new Date(),
    },
    {
      new: true,
    },
  ).lean();

  if (!record) {
    throw new ApiError(404, "Notification not found.");
  }

  return serializeNotificationDelivery(record);
};

export const markAllMyNotificationsAsRead = async (user) => {
  await NotificationDelivery.updateMany(
    {
      schoolId: user.schoolId,
      recipientUserId: user.id,
      status: "active",
      isRead: false,
    },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    },
  );

  return {
    updated: true,
  };
};

export const getCommunicationSummary = async ({ user }) => {
  const now = new Date();
  const [unreadCount, recentNotifications, dashboardAlerts, announcementCounts] =
    await Promise.all([
      NotificationDelivery.countDocuments({
        schoolId: user.schoolId,
        recipientUserId: user.id,
        status: "active",
        isRead: false,
      }),
      NotificationDelivery.find({
        schoolId: user.schoolId,
        recipientUserId: user.id,
        status: "active",
      })
        .sort({ isRead: 1, deliveredAt: -1, createdAt: -1 })
        .limit(NOTIFICATION_PREVIEW_LIMIT)
        .lean(),
      NotificationDelivery.find({
        schoolId: user.schoolId,
        recipientUserId: user.id,
        status: "active",
        "notificationSnapshot.showOnDashboard": true,
        $or: [
          { "notificationSnapshot.expiresAt": null },
          { "notificationSnapshot.expiresAt": { $gt: now } },
        ],
      })
        .sort({ isRead: 1, deliveredAt: -1, createdAt: -1 })
        .limit(DASHBOARD_ALERT_LIMIT)
        .lean(),
      Announcement.aggregate([
        {
          $match: {
            schoolId: user.schoolId,
          },
        },
        {
          $group: {
            _id: "$status",
            total: {
              $sum: 1,
            },
            urgent: {
              $sum: {
                $cond: [{ $eq: ["$priority", "urgent"] }, 1, 0],
              },
            },
          },
        },
      ]),
    ]);

  const counts = announcementCounts.reduce(
    (accumulator, item) => ({
      ...accumulator,
      [item._id]: item.total,
      urgent: accumulator.urgent + Number(item.urgent ?? 0),
    }),
    {
      draft: 0,
      published: 0,
      archived: 0,
      urgent: 0,
    },
  );

  return {
    unreadCount,
    recentNotifications: recentNotifications.map(serializeNotificationDelivery),
    dashboardAlerts: dashboardAlerts.map(serializeNotificationDelivery),
    metrics: [
      {
        title: "Unread Notifications",
        value: unreadCount,
        context: "Notifications that still need your acknowledgement or review.",
      },
      {
        title: "Published Announcements",
        value: counts.published,
        context: "School-wide or targeted communications currently published.",
      },
      {
        title: "Draft Announcements",
        value: counts.draft,
        context: "Announcements still being prepared before publication.",
      },
      {
        title: "Urgent Items",
        value: counts.urgent,
        context: "High-priority communications flagged for fast attention.",
      },
    ],
  };
};

export const listCommunicationStudentOptions = async ({ query, user }) => {
  const search = normalizeString(query.search);
  const limit = Math.min(Math.max(Number(query.limit ?? 20) || 20, 1), 50);
  const optionQuery = {
    schoolId: user.schoolId,
    status: "active",
  };

  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    optionQuery.$or = [
      { "basicProfile.firstName": regex },
      { "basicProfile.lastName": regex },
      { "academicInfo.admissionNumber": regex },
      { "academicInfo.className": regex },
    ];
  }

  const students = await Student.find(optionQuery)
    .sort({ "basicProfile.firstName": 1, "basicProfile.lastName": 1 })
    .limit(limit)
    .select(
      "basicProfile.firstName basicProfile.lastName academicInfo.admissionNumber academicInfo.className academicInfo.section",
    )
    .lean();

  return students.map((student) => ({
    id: `${student._id}`,
    label: `${student.basicProfile?.firstName ?? ""} ${student.basicProfile?.lastName ?? ""}`.trim(),
    admissionNumber: student.academicInfo?.admissionNumber ?? "",
    className: student.academicInfo?.className ?? "",
    section: student.academicInfo?.section ?? "",
  }));
};

export const listCommunicationStaffOptions = async ({ query, user }) => {
  const search = normalizeString(query.search);
  const limit = Math.min(Math.max(Number(query.limit ?? 20) || 20, 1), 50);
  const optionQuery = {
    schoolId: user.schoolId,
    status: "active",
  };

  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    optionQuery.$or = [
      { "basicProfile.firstName": regex },
      { "basicProfile.lastName": regex },
      { "employmentInfo.employeeCode": regex },
      { "employmentInfo.department": regex },
      { "employmentInfo.designation": regex },
    ];
  }

  const staffMembers = await Staff.find(optionQuery)
    .sort({ "basicProfile.firstName": 1, "basicProfile.lastName": 1 })
    .limit(limit)
    .select(
      "basicProfile.firstName basicProfile.lastName employmentInfo.employeeCode employmentInfo.department employmentInfo.designation",
    )
    .lean();

  return staffMembers.map((staffMember) => ({
    id: `${staffMember._id}`,
    label: `${staffMember.basicProfile?.firstName ?? ""} ${staffMember.basicProfile?.lastName ?? ""}`.trim(),
    employeeCode: staffMember.employmentInfo?.employeeCode ?? "",
    department: staffMember.employmentInfo?.department ?? "",
    designation: staffMember.employmentInfo?.designation ?? "",
  }));
};
