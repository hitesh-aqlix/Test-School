import SchoolProfile from "../models/SchoolProfile.js";
import ApiError from "../utils/apiError.js";
import { serializeSchoolProfile } from "../utils/schoolProfileSerializer.js";

const ensureValidAcademicYearRange = ({
  academicYearStart,
  academicYearEnd,
}) => {
  const start = new Date(academicYearStart);
  const end = new Date(academicYearEnd);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new ApiError(400, "Academic year dates must be valid.");
  }

  if (end < start) {
    throw new ApiError(
      400,
      "Academic year end date must be on or after the academic year start date.",
    );
  }
};

const buildSchoolProfilePayload = ({ input, schoolId }) => {
  ensureValidAcademicYearRange({
    academicYearStart: input.academicYearStart,
    academicYearEnd: input.academicYearEnd,
  });

  return {
    schoolId,
    schoolName: input.schoolName.trim(),
    logo: input.logo?.trim() ?? "",
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    alternatePhone: input.alternatePhone?.trim() ?? "",
    address: input.address.trim(),
    city: input.city.trim(),
    state: input.state.trim(),
    country: input.country.trim(),
    pincode: input.pincode.trim(),
    affiliationNumber: input.affiliationNumber?.trim() ?? "",
    registrationNumber: input.registrationNumber?.trim() ?? "",
    managementContactName: input.managementContactName.trim(),
    managementContactPhone: input.managementContactPhone.trim(),
    academicYearStart: input.academicYearStart,
    academicYearEnd: input.academicYearEnd,
    schoolCode: input.schoolCode.trim(),
    website: input.website?.trim() ?? "",
    status: input.status ?? "active",
  };
};

const mergeSchoolProfileInput = (currentProfile, input = {}) => ({
  schoolName: input.schoolName ?? currentProfile.schoolName ?? "",
  logo: input.logo ?? currentProfile.logo ?? "",
  email: input.email ?? currentProfile.email ?? "",
  phone: input.phone ?? currentProfile.phone ?? "",
  alternatePhone: input.alternatePhone ?? currentProfile.alternatePhone ?? "",
  address: input.address ?? currentProfile.address ?? "",
  city: input.city ?? currentProfile.city ?? "",
  state: input.state ?? currentProfile.state ?? "",
  country: input.country ?? currentProfile.country ?? "",
  pincode: input.pincode ?? currentProfile.pincode ?? "",
  affiliationNumber:
    input.affiliationNumber ?? currentProfile.affiliationNumber ?? "",
  registrationNumber:
    input.registrationNumber ?? currentProfile.registrationNumber ?? "",
  managementContactName:
    input.managementContactName ?? currentProfile.managementContactName ?? "",
  managementContactPhone:
    input.managementContactPhone ?? currentProfile.managementContactPhone ?? "",
  academicYearStart:
    input.academicYearStart ?? currentProfile.academicYearStart ?? null,
  academicYearEnd:
    input.academicYearEnd ?? currentProfile.academicYearEnd ?? null,
  schoolCode: input.schoolCode ?? currentProfile.schoolCode ?? "",
  website: input.website ?? currentProfile.website ?? "",
  status: input.status ?? currentProfile.status ?? "active",
});

const findSchoolProfileByIdOrThrow = async ({ schoolProfileId, schoolId }) => {
  const schoolProfile = await SchoolProfile.findOne({
    _id: schoolProfileId,
    schoolId,
  }).lean();

  if (!schoolProfile) {
    throw new ApiError(404, "School profile not found.");
  }

  return schoolProfile;
};

export const getCurrentSchoolProfile = async (user) => {
  const schoolProfile = await SchoolProfile.findOne({
    schoolId: user.schoolId,
  }).lean();

  return schoolProfile ? serializeSchoolProfile(schoolProfile) : null;
};

export const getSchoolProfileById = async ({ schoolProfileId, user }) => {
  const schoolProfile = await findSchoolProfileByIdOrThrow({
    schoolProfileId,
    schoolId: user.schoolId,
  });

  return serializeSchoolProfile(schoolProfile);
};

export const createSchoolProfile = async ({ input, user }) => {
  const existingSchoolProfile = await SchoolProfile.findOne({
    schoolId: user.schoolId,
  }).lean();

  if (existingSchoolProfile) {
    throw new ApiError(
      409,
      "A school profile already exists for this school. Update the existing profile instead.",
    );
  }

  const payload = buildSchoolProfilePayload({
    input,
    schoolId: user.schoolId,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const schoolProfile = await SchoolProfile.create(payload);
  const createdSchoolProfile = await SchoolProfile.findById(
    schoolProfile._id,
  ).lean();

  return serializeSchoolProfile(createdSchoolProfile);
};

export const updateSchoolProfile = async ({
  schoolProfileId,
  input,
  user,
}) => {
  const currentProfile = await findSchoolProfileByIdOrThrow({
    schoolProfileId,
    schoolId: user.schoolId,
  });
  const mergedInput = mergeSchoolProfileInput(currentProfile, input);
  const payload = buildSchoolProfilePayload({
    input: mergedInput,
    schoolId: user.schoolId,
  });

  payload.updatedBy = user.id;

  const updatedSchoolProfile = await SchoolProfile.findOneAndUpdate(
    {
      _id: schoolProfileId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  return serializeSchoolProfile(updatedSchoolProfile);
};

export const updateSchoolProfileStatus = async ({
  schoolProfileId,
  input,
  user,
}) => {
  const nextStatus = input.status ?? "active";

  const updatedSchoolProfile = await SchoolProfile.findOneAndUpdate(
    {
      _id: schoolProfileId,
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

  if (!updatedSchoolProfile) {
    throw new ApiError(404, "School profile not found.");
  }

  return serializeSchoolProfile(updatedSchoolProfile);
};

export const deactivateSchoolProfile = async ({ schoolProfileId, user }) =>
  updateSchoolProfileStatus({
    schoolProfileId,
    user,
    input: {
      status: "inactive",
    },
  });
