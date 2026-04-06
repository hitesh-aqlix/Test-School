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

export const serializeStudent = (student) => {
  const source = student.toObject ? student.toObject() : student;

  return {
    id: source._id.toString(),
    schoolId: source.schoolId,
    userId: normalizeObjectId(source.user),
    basicProfile: source.basicProfile ?? {},
    academicInfo: {
      ...(source.academicInfo ?? {}),
      promotionHistory: source.academicInfo?.promotionHistory ?? [],
    },
    guardianInfo: source.guardianInfo ?? {},
    contactInfo: source.contactInfo ?? {},
    emergencyInfo: source.emergencyInfo ?? {},
    medicalInfo: source.medicalInfo ?? {},
    documents: source.documents ?? [],
    portalAccess: source.portalAccess ?? {},
    status: source.status,
    studentStatus: source.studentStatus,
    notes: source.notes ?? "",
    createdBy: normalizeObjectId(source.createdBy),
    updatedBy: normalizeObjectId(source.updatedBy),
    deactivatedAt: source.deactivatedAt,
    deactivatedBy: normalizeObjectId(source.deactivatedBy),
    createdAt: source.createdAt,
    updatedAt: source.updatedAt,
  };
};

