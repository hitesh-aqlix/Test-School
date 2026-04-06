import Staff from "../models/Staff.js";
import User from "../models/User.js";
import { ROLES } from "../constants/roles.js";
import ApiError from "../utils/apiError.js";
import { serializeStaff } from "../utils/staffSerializer.js";

const MAX_PAGE_SIZE = 50;

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeQualificationEntries = (qualifications = []) =>
  qualifications
    .map((qualification) => ({
      qualification: qualification.qualification?.trim() ?? "",
      specialization: qualification.specialization?.trim() ?? "",
      institution: qualification.institution?.trim() ?? "",
      yearOfPassing: qualification.yearOfPassing?.trim() ?? "",
      score: qualification.score?.trim() ?? "",
    }))
    .filter((qualification) => qualification.qualification);

const mergeStaffInput = (currentStaff, input = {}) => ({
  basicProfile: {
    ...(currentStaff.basicProfile ?? {}),
    ...(input.basicProfile ?? {}),
  },
  employmentInfo: {
    ...(currentStaff.employmentInfo ?? {}),
    ...(input.employmentInfo ?? {}),
  },
  contactInfo: {
    ...(currentStaff.contactInfo ?? {}),
    ...(input.contactInfo ?? {}),
  },
  emergencyInfo: {
    ...(currentStaff.emergencyInfo ?? {}),
    ...(input.emergencyInfo ?? {}),
  },
  qualifications: input.qualifications ?? currentStaff.qualifications ?? [],
  bankInfo: {
    ...(currentStaff.bankInfo ?? {}),
    ...(input.bankInfo ?? {}),
  },
  status: input.status ?? currentStaff.status ?? "active",
  notes: input.notes ?? currentStaff.notes ?? "",
});

const buildStaffPayload = ({ input, schoolId, linkedUserId }) => ({
  schoolId,
  user: linkedUserId ?? null,
  basicProfile: {
    firstName: input.basicProfile.firstName.trim(),
    middleName: input.basicProfile.middleName?.trim() ?? "",
    lastName: input.basicProfile.lastName.trim(),
    photoUrl: input.basicProfile.photoUrl?.trim() ?? "",
  },
  employmentInfo: {
    employeeCode: input.employmentInfo.employeeCode.trim(),
    department: input.employmentInfo.department.trim(),
    designation: input.employmentInfo.designation.trim(),
    joiningDate: input.employmentInfo.joiningDate,
    employmentType: input.employmentInfo.employmentType?.trim() ?? "full-time",
  },
  contactInfo: {
    email: input.contactInfo.email.trim().toLowerCase(),
    phoneNumber: input.contactInfo.phoneNumber.trim(),
    alternativePhoneNumber:
      input.contactInfo.alternativePhoneNumber?.trim() ?? "",
    address: input.contactInfo.address?.trim() ?? "",
    city: input.contactInfo.city?.trim() ?? "",
    state: input.contactInfo.state?.trim() ?? "",
    postalCode: input.contactInfo.postalCode?.trim() ?? "",
    country: input.contactInfo.country?.trim() ?? "",
  },
  emergencyInfo: {
    contactName: input.emergencyInfo.contactName.trim(),
    relation: input.emergencyInfo.relation.trim(),
    phoneNumber: input.emergencyInfo.phoneNumber.trim(),
    alternativePhoneNumber:
      input.emergencyInfo.alternativePhoneNumber?.trim() ?? "",
  },
  qualifications: normalizeQualificationEntries(input.qualifications),
  bankInfo: {
    bankName: input.bankInfo.bankName?.trim() ?? "",
    accountHolderName: input.bankInfo.accountHolderName?.trim() ?? "",
    accountNumberMasked: input.bankInfo.accountNumberMasked?.trim() ?? "",
    ifscCode: input.bankInfo.ifscCode?.trim() ?? "",
    branchName: input.bankInfo.branchName?.trim() ?? "",
    upiId: input.bankInfo.upiId?.trim() ?? "",
  },
  status: input.status ?? "active",
  notes: input.notes?.trim() ?? "",
});

const buildListQuery = ({ user, filters }) => {
  const query = {
    schoolId: user.schoolId,
  };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { "basicProfile.firstName": regex },
      { "basicProfile.lastName": regex },
      { "employmentInfo.employeeCode": regex },
      { "employmentInfo.department": regex },
      { "employmentInfo.designation": regex },
      { "contactInfo.email": regex },
      { "contactInfo.phoneNumber": regex },
    ];
  }

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.department) {
    query["employmentInfo.department"] = filters.department;
  }

  if (filters.designation) {
    query["employmentInfo.designation"] = filters.designation;
  }

  return query;
};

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

const findStaffOrThrow = async ({ staffId, schoolId }) => {
  const staff = await Staff.findOne({
    _id: staffId,
    schoolId,
  }).lean();

  if (!staff) {
    throw new ApiError(404, "Staff record not found.");
  }

  return staff;
};

const ensureUniqueEmployeeCode = async ({
  schoolId,
  employeeCode,
  excludeStaffId = null,
}) => {
  const existingStaff = await Staff.findOne({
    schoolId,
    "employmentInfo.employeeCode": employeeCode,
    ...(excludeStaffId ? { _id: { $ne: excludeStaffId } } : {}),
  }).lean();

  if (existingStaff) {
    throw new ApiError(409, "A staff member with this employee code already exists.");
  }
};

const resolveLinkedStaffUser = async ({ email, schoolId }) => {
  if (!email) {
    return null;
  }

  const linkedUser = await User.findOne({
    email,
    schoolId,
  });

  if (!linkedUser) {
    return null;
  }

  if (linkedUser.role !== ROLES.STAFF) {
    throw new ApiError(
      409,
      "Staff email must belong to a staff user account.",
    );
  }

  return linkedUser;
};

const syncLinkedStaffUser = async ({ userId, schoolId, staffPayload }) => {
  if (!userId) {
    return;
  }

  await User.findByIdAndUpdate(userId, {
    schoolId,
    role: ROLES.STAFF,
    profile: {
      firstName: staffPayload.basicProfile.firstName,
      lastName: staffPayload.basicProfile.lastName,
      phoneNumber: staffPayload.contactInfo.phoneNumber,
      avatarUrl: staffPayload.basicProfile.photoUrl,
      employeeId: staffPayload.employmentInfo.employeeCode,
      className: "",
      section: "",
      admissionNumber: "",
      guardianName: "",
    },
  });
};

const findSelfStaffQuery = (user) => {
  const orConditions = [
    { user: user.id },
    { "contactInfo.email": user.email?.toLowerCase() },
  ].filter((condition) =>
    Object.values(condition).every(
      (value) => value !== undefined && value !== "",
    ),
  );

  if (user.profile?.employeeId) {
    orConditions.push({
      "employmentInfo.employeeCode": user.profile.employeeId,
    });
  }

  return {
    schoolId: user.schoolId,
    $or: orConditions,
  };
};

export const listStaffMembers = async ({ query, user }) => {
  const filters = {
    search: query.search?.trim() ?? "",
    status: query.status?.trim() ?? "",
    department: query.department?.trim() ?? "",
    designation: query.designation?.trim() ?? "",
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildListQuery({ user, filters });

  const [staffMembers, total] = await Promise.all([
    Staff.find(listQuery)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Staff.countDocuments(listQuery),
  ]);

  return {
    staff: staffMembers.map(serializeStaff),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      filters,
    },
  };
};

export const createStaffMember = async ({ input, user }) => {
  await ensureUniqueEmployeeCode({
    schoolId: user.schoolId,
    employeeCode: input.employmentInfo.employeeCode.trim(),
  });

  const linkedUser = await resolveLinkedStaffUser({
    email: input.contactInfo.email?.trim().toLowerCase(),
    schoolId: user.schoolId,
  });

  const payload = buildStaffPayload({
    input,
    schoolId: user.schoolId,
    linkedUserId: linkedUser?._id ?? null,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const staff = await Staff.create(payload);

  await syncLinkedStaffUser({
    userId: payload.user,
    schoolId: user.schoolId,
    staffPayload: payload,
  });

  const createdStaff = await Staff.findById(staff._id).lean();
  return serializeStaff(createdStaff);
};

export const getStaffMemberById = async ({ staffId, user }) => {
  const staff = await findStaffOrThrow({
    staffId,
    schoolId: user.schoolId,
  });

  return serializeStaff(staff);
};

export const getStaffSelfProfile = async (user) => {
  const query = findSelfStaffQuery(user);
  const staff = await Staff.findOne(query).lean();

  if (!staff) {
    throw new ApiError(
      404,
      "No staff profile is linked to the current account.",
    );
  }

  return serializeStaff(staff);
};

export const updateStaffMember = async ({ staffId, input, user }) => {
  const currentStaff = await findStaffOrThrow({
    staffId,
    schoolId: user.schoolId,
  });
  const mergedInput = mergeStaffInput(currentStaff, input);

  await ensureUniqueEmployeeCode({
    schoolId: user.schoolId,
    employeeCode: mergedInput.employmentInfo.employeeCode.trim(),
    excludeStaffId: staffId,
  });

  const linkedUser = await resolveLinkedStaffUser({
    email: mergedInput.contactInfo.email?.trim().toLowerCase(),
    schoolId: user.schoolId,
  });

  const payload = buildStaffPayload({
    input: mergedInput,
    schoolId: user.schoolId,
    linkedUserId: linkedUser?._id ?? currentStaff.user ?? null,
  });

  payload.updatedBy = user.id;

  const updatedStaff = await Staff.findOneAndUpdate(
    {
      _id: staffId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  await syncLinkedStaffUser({
    userId: payload.user,
    schoolId: user.schoolId,
    staffPayload: payload,
  });

  return serializeStaff(updatedStaff);
};

export const updateStaffMemberStatus = async ({ staffId, input, user }) => {
  const nextStatus = input.status ?? "active";

  const updatedStaff = await Staff.findOneAndUpdate(
    {
      _id: staffId,
      schoolId: user.schoolId,
    },
    {
      status: nextStatus,
      updatedBy: user.id,
      deactivatedAt: nextStatus === "inactive" ? new Date() : null,
      deactivatedBy: nextStatus === "inactive" ? user.id : null,
    },
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  if (!updatedStaff) {
    throw new ApiError(404, "Staff record not found.");
  }

  return serializeStaff(updatedStaff);
};

export const deactivateStaffMember = async ({ staffId, user }) =>
  updateStaffMemberStatus({
    staffId,
    user,
    input: {
      status: "inactive",
    },
  });
