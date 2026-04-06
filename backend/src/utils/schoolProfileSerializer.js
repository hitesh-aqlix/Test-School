const normalizeObjectId = (value) => {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    return value;
  }

  if (value._id) {
    return value._id.toString();
  }

  return value.toString ? value.toString() : null;
};

export const serializeSchoolProfile = (schoolProfile) => {
  const source = schoolProfile.toObject ? schoolProfile.toObject() : schoolProfile;

  return {
    id: source._id.toString(),
    schoolId: source.schoolId,
    schoolName: source.schoolName,
    logo: source.logo ?? "",
    email: source.email,
    phone: source.phone,
    alternatePhone: source.alternatePhone ?? "",
    address: source.address,
    city: source.city,
    state: source.state,
    country: source.country,
    pincode: source.pincode,
    affiliationNumber: source.affiliationNumber ?? "",
    registrationNumber: source.registrationNumber ?? "",
    managementContactName: source.managementContactName,
    managementContactPhone: source.managementContactPhone,
    academicYearStart: source.academicYearStart,
    academicYearEnd: source.academicYearEnd,
    schoolCode: source.schoolCode,
    website: source.website ?? "",
    status: source.status,
    createdBy: normalizeObjectId(source.createdBy),
    updatedBy: normalizeObjectId(source.updatedBy),
    deactivatedAt: source.deactivatedAt,
    deactivatedBy: normalizeObjectId(source.deactivatedBy),
    createdAt: source.createdAt,
    updatedAt: source.updatedAt,
  };
};
