import Student from "../models/Student.js";
import User from "../models/User.js";
import { ROLES } from "../constants/roles.js";
import ApiError from "../utils/apiError.js";
import { serializeStudent } from "../utils/studentSerializer.js";

const MAX_PAGE_SIZE = 50;

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeStringArray = (values = []) =>
  values
    .map((value) => `${value}`.trim())
    .filter(Boolean);

const normalizeDocumentMetadata = (documents = []) =>
  documents
    .map((document) => ({
      title: document.title?.trim() ?? "",
      category: document.category?.trim() ?? "general",
      documentNumber: document.documentNumber?.trim() ?? "",
      fileName: document.fileName?.trim() ?? "",
      mimeType: document.mimeType?.trim() ?? "",
      fileSizeKb: Number(document.fileSizeKb ?? 0) || 0,
      url: document.url?.trim() ?? "",
      uploadedAt: document.uploadedAt ?? new Date(),
    }))
    .filter((document) => document.title);

const normalizePromotionHistory = (history = []) =>
  history.map((entry) => ({
    academicYear: entry.academicYear?.trim() ?? "",
    fromClassName: entry.fromClassName?.trim() ?? "",
    fromSection: entry.fromSection?.trim() ?? "",
    toClassName: entry.toClassName?.trim() ?? "",
    toSection: entry.toSection?.trim() ?? "",
    promotedOn: entry.promotedOn ?? null,
    status: entry.status ?? "planned",
    notes: entry.notes?.trim() ?? "",
  }));

const hasSecondaryGuardian = (secondaryGuardian = {}) =>
  [
    secondaryGuardian.firstName,
    secondaryGuardian.lastName,
    secondaryGuardian.phoneNumber,
    secondaryGuardian.email,
  ].some((value) => `${value ?? ""}`.trim() !== "");

const mergeStudentInput = (currentStudent, input = {}) => ({
  basicProfile: {
    ...(currentStudent.basicProfile ?? {}),
    ...(input.basicProfile ?? {}),
  },
  academicInfo: {
    ...(currentStudent.academicInfo ?? {}),
    ...(input.academicInfo ?? {}),
    promotionHistory:
      input.academicInfo?.promotionHistory ??
      currentStudent.academicInfo?.promotionHistory ??
      [],
  },
  guardianInfo: {
    primaryGuardian: {
      ...(currentStudent.guardianInfo?.primaryGuardian ?? {}),
      ...(input.guardianInfo?.primaryGuardian ?? {}),
    },
    secondaryGuardian: {
      ...(currentStudent.guardianInfo?.secondaryGuardian ?? {}),
      ...(input.guardianInfo?.secondaryGuardian ?? {}),
    },
  },
  contactInfo: {
    ...(currentStudent.contactInfo ?? {}),
    ...(input.contactInfo ?? {}),
  },
  emergencyInfo: {
    ...(currentStudent.emergencyInfo ?? {}),
    ...(input.emergencyInfo ?? {}),
  },
  medicalInfo: {
    ...(currentStudent.medicalInfo ?? {}),
    ...(input.medicalInfo ?? {}),
  },
  documents: input.documents ?? currentStudent.documents ?? [],
  portalAccess: {
    ...(currentStudent.portalAccess ?? {}),
    ...(input.portalAccess ?? {}),
  },
  status: input.status ?? currentStudent.status ?? "active",
  studentStatus:
    input.studentStatus ?? currentStudent.studentStatus ?? "enrolled",
  notes: input.notes ?? currentStudent.notes ?? "",
});

const buildStudentPayload = ({ input, schoolId, linkedUserId }) => ({
  schoolId,
  user: linkedUserId ?? null,
  basicProfile: {
    firstName: input.basicProfile.firstName.trim(),
    middleName: input.basicProfile.middleName?.trim() ?? "",
    lastName: input.basicProfile.lastName.trim(),
    gender: input.basicProfile.gender,
    dateOfBirth: input.basicProfile.dateOfBirth,
    photoUrl: input.basicProfile.photoUrl?.trim() ?? "",
    bloodGroup: input.basicProfile.bloodGroup?.trim() ?? "",
    nationality: input.basicProfile.nationality?.trim() ?? "",
  },
  academicInfo: {
    admissionNumber: input.academicInfo.admissionNumber.trim(),
    rollNumber: input.academicInfo.rollNumber.trim(),
    admissionDate: input.academicInfo.admissionDate,
    academicYear: input.academicInfo.academicYear.trim(),
    className: input.academicInfo.className.trim(),
    section: input.academicInfo.section.trim(),
    stream: input.academicInfo.stream?.trim() ?? "",
    house: input.academicInfo.house?.trim() ?? "",
    transportRoute: input.academicInfo.transportRoute?.trim() ?? "",
    previousSchool: input.academicInfo.previousSchool?.trim() ?? "",
    promotionHistory: normalizePromotionHistory(
      input.academicInfo.promotionHistory,
    ),
    isPromotionReady: Boolean(input.academicInfo.isPromotionReady),
  },
  guardianInfo: {
    primaryGuardian: {
      relation: input.guardianInfo.primaryGuardian.relation.trim(),
      firstName: input.guardianInfo.primaryGuardian.firstName.trim(),
      lastName: input.guardianInfo.primaryGuardian.lastName?.trim() ?? "",
      phoneNumber: input.guardianInfo.primaryGuardian.phoneNumber.trim(),
      alternativePhoneNumber:
        input.guardianInfo.primaryGuardian.alternativePhoneNumber?.trim() ?? "",
      email: input.guardianInfo.primaryGuardian.email?.trim().toLowerCase() ?? "",
      occupation: input.guardianInfo.primaryGuardian.occupation?.trim() ?? "",
      address: input.guardianInfo.primaryGuardian.address?.trim() ?? "",
    },
    secondaryGuardian: hasSecondaryGuardian(input.guardianInfo.secondaryGuardian)
      ? {
          relation: input.guardianInfo.secondaryGuardian.relation?.trim() ?? "",
          firstName: input.guardianInfo.secondaryGuardian.firstName?.trim() ?? "",
          lastName: input.guardianInfo.secondaryGuardian.lastName?.trim() ?? "",
          phoneNumber:
            input.guardianInfo.secondaryGuardian.phoneNumber?.trim() ?? "",
          alternativePhoneNumber:
            input.guardianInfo.secondaryGuardian.alternativePhoneNumber?.trim() ??
            "",
          email:
            input.guardianInfo.secondaryGuardian.email?.trim().toLowerCase() ?? "",
          occupation:
            input.guardianInfo.secondaryGuardian.occupation?.trim() ?? "",
          address: input.guardianInfo.secondaryGuardian.address?.trim() ?? "",
        }
      : null,
  },
  contactInfo: {
    email: input.contactInfo.email?.trim().toLowerCase() ?? "",
    phoneNumber: input.contactInfo.phoneNumber?.trim() ?? "",
    alternativePhoneNumber:
      input.contactInfo.alternativePhoneNumber?.trim() ?? "",
    currentAddress: input.contactInfo.currentAddress?.trim() ?? "",
    permanentAddress: input.contactInfo.permanentAddress?.trim() ?? "",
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
    notes: input.emergencyInfo.notes?.trim() ?? "",
  },
  medicalInfo: {
    allergies: normalizeStringArray(input.medicalInfo.allergies),
    chronicConditions: normalizeStringArray(input.medicalInfo.chronicConditions),
    medications: normalizeStringArray(input.medicalInfo.medications),
    physicianName: input.medicalInfo.physicianName?.trim() ?? "",
    physicianContact: input.medicalInfo.physicianContact?.trim() ?? "",
    notes: input.medicalInfo.notes?.trim() ?? "",
  },
  documents: normalizeDocumentMetadata(input.documents),
  portalAccess: {
    email: input.portalAccess.email?.trim().toLowerCase() ?? "",
    enabled: Boolean(input.portalAccess.enabled),
  },
  status: input.status ?? "active",
  studentStatus: input.studentStatus ?? "enrolled",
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
      { "academicInfo.admissionNumber": regex },
      { "academicInfo.rollNumber": regex },
      { "academicInfo.className": regex },
      { "guardianInfo.primaryGuardian.firstName": regex },
      { "guardianInfo.primaryGuardian.lastName": regex },
    ];
  }

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.studentStatus) {
    query.studentStatus = filters.studentStatus;
  }

  if (filters.className) {
    query["academicInfo.className"] = filters.className;
  }

  if (filters.section) {
    query["academicInfo.section"] = filters.section;
  }

  if (filters.academicYear) {
    query["academicInfo.academicYear"] = filters.academicYear;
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

const findStudentOrThrow = async ({ studentId, schoolId }) => {
  const student = await Student.findOne({
    _id: studentId,
    schoolId,
  }).lean();

  if (!student) {
    throw new ApiError(404, "Student record not found.");
  }

  return student;
};

const ensureUniqueAcademicInfo = async ({
  schoolId,
  academicInfo,
  excludeStudentId = null,
}) => {
  const duplicateAdmissionNumber = await Student.findOne({
    schoolId,
    "academicInfo.admissionNumber": academicInfo.admissionNumber,
    ...(excludeStudentId ? { _id: { $ne: excludeStudentId } } : {}),
  }).lean();

  if (duplicateAdmissionNumber) {
    throw new ApiError(
      409,
      "A student with this admission number already exists.",
    );
  }

  const duplicateRollNumber = await Student.findOne({
    schoolId,
    "academicInfo.className": academicInfo.className,
    "academicInfo.section": academicInfo.section,
    "academicInfo.rollNumber": academicInfo.rollNumber,
    ...(excludeStudentId ? { _id: { $ne: excludeStudentId } } : {}),
  }).lean();

  if (duplicateRollNumber) {
    throw new ApiError(
      409,
      "This roll number is already assigned in the selected class and section.",
    );
  }
};

const resolveStudentPortalUser = async ({ email, schoolId }) => {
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

  if (linkedUser.role !== ROLES.STUDENT) {
    throw new ApiError(
      409,
      "Portal access email must belong to a student user account.",
    );
  }

  return linkedUser;
};

const syncLinkedStudentUser = async ({ userId, schoolId, studentPayload }) => {
  if (!userId) {
    return;
  }

  await User.findByIdAndUpdate(userId, {
    schoolId,
    role: ROLES.STUDENT,
    profile: {
      firstName: studentPayload.basicProfile.firstName,
      lastName: studentPayload.basicProfile.lastName,
      phoneNumber: studentPayload.contactInfo.phoneNumber,
      avatarUrl: studentPayload.basicProfile.photoUrl,
      admissionNumber: studentPayload.academicInfo.admissionNumber,
      className: studentPayload.academicInfo.className,
      section: studentPayload.academicInfo.section,
      guardianName: `${studentPayload.guardianInfo.primaryGuardian.firstName} ${studentPayload.guardianInfo.primaryGuardian.lastName}`.trim(),
    },
  });
};

const findSelfStudentQuery = (user) => {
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

export const listStudents = async ({ query, user }) => {
  const filters = {
    search: query.search?.trim() ?? "",
    status: query.status?.trim() ?? "",
    studentStatus: query.studentStatus?.trim() ?? "",
    className: query.className?.trim() ?? "",
    section: query.section?.trim() ?? "",
    academicYear: query.academicYear?.trim() ?? "",
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildListQuery({ user, filters });

  const [students, total] = await Promise.all([
    Student.find(listQuery)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Student.countDocuments(listQuery),
  ]);

  return {
    students: students.map(serializeStudent),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      filters,
    },
  };
};

export const createStudent = async ({ input, user }) => {
  const linkedUser = await resolveStudentPortalUser({
    email: input.portalAccess?.email?.trim().toLowerCase(),
    schoolId: user.schoolId,
  });

  await ensureUniqueAcademicInfo({
    schoolId: user.schoolId,
    academicInfo: input.academicInfo,
  });

  const payload = buildStudentPayload({
    input,
    schoolId: user.schoolId,
    linkedUserId: linkedUser?._id ?? null,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const student = await Student.create(payload);

  await syncLinkedStudentUser({
    userId: payload.user,
    schoolId: user.schoolId,
    studentPayload: payload,
  });

  const createdStudent = await Student.findById(student._id).lean();
  return serializeStudent(createdStudent);
};

export const getStudentById = async ({ studentId, user }) => {
  const student = await findStudentOrThrow({
    studentId,
    schoolId: user.schoolId,
  });

  return serializeStudent(student);
};

export const getStudentSelfProfile = async (user) => {
  const query = findSelfStudentQuery(user);
  const student = await Student.findOne(query).lean();

  if (!student) {
    throw new ApiError(
      404,
      "No student profile is linked to the current account.",
    );
  }

  return serializeStudent(student);
};

export const updateStudent = async ({ studentId, input, user }) => {
  const currentStudent = await findStudentOrThrow({
    studentId,
    schoolId: user.schoolId,
  });
  const mergedInput = mergeStudentInput(currentStudent, input);

  const linkedUser = await resolveStudentPortalUser({
    email: mergedInput.portalAccess?.email?.trim().toLowerCase(),
    schoolId: user.schoolId,
  });

  await ensureUniqueAcademicInfo({
    schoolId: user.schoolId,
    academicInfo: mergedInput.academicInfo,
    excludeStudentId: studentId,
  });

  const payload = buildStudentPayload({
    input: mergedInput,
    schoolId: user.schoolId,
    linkedUserId:
      linkedUser?._id ?? currentStudent.user ?? null,
  });

  payload.updatedBy = user.id;

  const updatedStudent = await Student.findOneAndUpdate(
    {
      _id: studentId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  await syncLinkedStudentUser({
    userId: payload.user,
    schoolId: user.schoolId,
    studentPayload: payload,
  });

  return serializeStudent(updatedStudent);
};

export const updateStudentStatus = async ({
  studentId,
  input,
  user,
}) => {
  const nextStatus = input.status ?? "active";
  const nextStudentStatus =
    input.studentStatus ?? (nextStatus === "inactive" ? "inactive" : "enrolled");

  const updatedStudent = await Student.findOneAndUpdate(
    {
      _id: studentId,
      schoolId: user.schoolId,
    },
    {
      status: nextStatus,
      studentStatus: nextStudentStatus,
      updatedBy: user.id,
      deactivatedAt: nextStatus === "inactive" ? new Date() : null,
      deactivatedBy: nextStatus === "inactive" ? user.id : null,
    },
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  if (!updatedStudent) {
    throw new ApiError(404, "Student record not found.");
  }

  return serializeStudent(updatedStudent);
};

export const deactivateStudent = async ({ studentId, user }) =>
  updateStudentStatus({
    studentId,
    user,
    input: {
      status: "inactive",
      studentStatus: "inactive",
    },
  });
