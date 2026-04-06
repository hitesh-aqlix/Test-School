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

export const serializeStaff = (staff) => {
  const source = staff.toObject ? staff.toObject() : staff;

  return {
    id: source._id.toString(),
    schoolId: source.schoolId,
    userId: normalizeObjectId(source.user),
    basicProfile: source.basicProfile ?? {},
    employmentInfo: source.employmentInfo ?? {},
    contactInfo: source.contactInfo ?? {},
    emergencyInfo: source.emergencyInfo ?? {},
    qualifications: source.qualifications ?? [],
    bankInfo: source.bankInfo ?? {},
    status: source.status,
    notes: source.notes ?? "",
    createdBy: normalizeObjectId(source.createdBy),
    updatedBy: normalizeObjectId(source.updatedBy),
    deactivatedAt: source.deactivatedAt,
    deactivatedBy: normalizeObjectId(source.deactivatedBy),
    createdAt: source.createdAt,
    updatedAt: source.updatedAt,
  };
};
