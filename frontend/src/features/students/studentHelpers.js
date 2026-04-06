export const studentStatusOptions = [
  { value: "enrolled", label: "Enrolled" },
  { value: "inactive", label: "Inactive" },
  { value: "promoted", label: "Promoted" },
  { value: "graduated", label: "Graduated" },
  { value: "transferred", label: "Transferred" },
  { value: "alumni", label: "Alumni" },
  { value: "suspended", label: "Suspended" },
];

export const recordStatusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const genderOptions = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

export const defaultStudentFilters = {
  search: "",
  status: "active",
  studentStatus: "",
  className: "",
  section: "",
  academicYear: "",
};

export const initialStudentFormValues = {
  basicProfile: {
    firstName: "",
    middleName: "",
    lastName: "",
    gender: "male",
    dateOfBirth: "",
    photoUrl: "",
    bloodGroup: "",
    nationality: "",
  },
  academicInfo: {
    admissionNumber: "",
    rollNumber: "",
    admissionDate: "",
    academicYear: "",
    className: "",
    section: "",
    stream: "",
    house: "",
    transportRoute: "",
    previousSchool: "",
    isPromotionReady: false,
    promotionHistory: [],
  },
  guardianInfo: {
    primaryGuardian: {
      relation: "Father",
      firstName: "",
      lastName: "",
      phoneNumber: "",
      alternativePhoneNumber: "",
      email: "",
      occupation: "",
      address: "",
    },
    secondaryGuardian: {
      relation: "Mother",
      firstName: "",
      lastName: "",
      phoneNumber: "",
      alternativePhoneNumber: "",
      email: "",
      occupation: "",
      address: "",
    },
  },
  contactInfo: {
    email: "",
    phoneNumber: "",
    alternativePhoneNumber: "",
    currentAddress: "",
    permanentAddress: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
  },
  emergencyInfo: {
    contactName: "",
    relation: "",
    phoneNumber: "",
    alternativePhoneNumber: "",
    notes: "",
  },
  medicalInfo: {
    allergiesText: "",
    chronicConditionsText: "",
    medicationsText: "",
    physicianName: "",
    physicianContact: "",
    notes: "",
  },
  documents: [],
  portalAccess: {
    email: "",
    enabled: false,
  },
  status: "active",
  studentStatus: "enrolled",
  notes: "",
};

const splitCommaValues = (value = "") =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export const createDocumentEntry = () => ({
  title: "",
  category: "",
  documentNumber: "",
  fileName: "",
  mimeType: "",
  fileSizeKb: "",
  url: "",
});

export const mapStudentToFormValues = (student) => ({
  basicProfile: {
    firstName: student.basicProfile?.firstName ?? "",
    middleName: student.basicProfile?.middleName ?? "",
    lastName: student.basicProfile?.lastName ?? "",
    gender: student.basicProfile?.gender ?? "male",
    dateOfBirth: student.basicProfile?.dateOfBirth?.slice?.(0, 10) ?? "",
    photoUrl: student.basicProfile?.photoUrl ?? "",
    bloodGroup: student.basicProfile?.bloodGroup ?? "",
    nationality: student.basicProfile?.nationality ?? "",
  },
  academicInfo: {
    admissionNumber: student.academicInfo?.admissionNumber ?? "",
    rollNumber: student.academicInfo?.rollNumber ?? "",
    admissionDate: student.academicInfo?.admissionDate?.slice?.(0, 10) ?? "",
    academicYear: student.academicInfo?.academicYear ?? "",
    className: student.academicInfo?.className ?? "",
    section: student.academicInfo?.section ?? "",
    stream: student.academicInfo?.stream ?? "",
    house: student.academicInfo?.house ?? "",
    transportRoute: student.academicInfo?.transportRoute ?? "",
    previousSchool: student.academicInfo?.previousSchool ?? "",
    isPromotionReady: Boolean(student.academicInfo?.isPromotionReady),
    promotionHistory: student.academicInfo?.promotionHistory ?? [],
  },
  guardianInfo: {
    primaryGuardian: {
      relation: student.guardianInfo?.primaryGuardian?.relation ?? "Father",
      firstName: student.guardianInfo?.primaryGuardian?.firstName ?? "",
      lastName: student.guardianInfo?.primaryGuardian?.lastName ?? "",
      phoneNumber: student.guardianInfo?.primaryGuardian?.phoneNumber ?? "",
      alternativePhoneNumber:
        student.guardianInfo?.primaryGuardian?.alternativePhoneNumber ?? "",
      email: student.guardianInfo?.primaryGuardian?.email ?? "",
      occupation: student.guardianInfo?.primaryGuardian?.occupation ?? "",
      address: student.guardianInfo?.primaryGuardian?.address ?? "",
    },
    secondaryGuardian: {
      relation: student.guardianInfo?.secondaryGuardian?.relation ?? "Mother",
      firstName: student.guardianInfo?.secondaryGuardian?.firstName ?? "",
      lastName: student.guardianInfo?.secondaryGuardian?.lastName ?? "",
      phoneNumber: student.guardianInfo?.secondaryGuardian?.phoneNumber ?? "",
      alternativePhoneNumber:
        student.guardianInfo?.secondaryGuardian?.alternativePhoneNumber ?? "",
      email: student.guardianInfo?.secondaryGuardian?.email ?? "",
      occupation: student.guardianInfo?.secondaryGuardian?.occupation ?? "",
      address: student.guardianInfo?.secondaryGuardian?.address ?? "",
    },
  },
  contactInfo: {
    email: student.contactInfo?.email ?? "",
    phoneNumber: student.contactInfo?.phoneNumber ?? "",
    alternativePhoneNumber: student.contactInfo?.alternativePhoneNumber ?? "",
    currentAddress: student.contactInfo?.currentAddress ?? "",
    permanentAddress: student.contactInfo?.permanentAddress ?? "",
    city: student.contactInfo?.city ?? "",
    state: student.contactInfo?.state ?? "",
    postalCode: student.contactInfo?.postalCode ?? "",
    country: student.contactInfo?.country ?? "",
  },
  emergencyInfo: {
    contactName: student.emergencyInfo?.contactName ?? "",
    relation: student.emergencyInfo?.relation ?? "",
    phoneNumber: student.emergencyInfo?.phoneNumber ?? "",
    alternativePhoneNumber: student.emergencyInfo?.alternativePhoneNumber ?? "",
    notes: student.emergencyInfo?.notes ?? "",
  },
  medicalInfo: {
    allergiesText: (student.medicalInfo?.allergies ?? []).join(", "),
    chronicConditionsText: (student.medicalInfo?.chronicConditions ?? []).join(", "),
    medicationsText: (student.medicalInfo?.medications ?? []).join(", "),
    physicianName: student.medicalInfo?.physicianName ?? "",
    physicianContact: student.medicalInfo?.physicianContact ?? "",
    notes: student.medicalInfo?.notes ?? "",
  },
  documents: student.documents ?? [],
  portalAccess: {
    email: student.portalAccess?.email ?? "",
    enabled: Boolean(student.portalAccess?.enabled),
  },
  status: student.status ?? "active",
  studentStatus: student.studentStatus ?? "enrolled",
  notes: student.notes ?? "",
});

export const buildStudentPayload = (values) => ({
  basicProfile: {
    ...values.basicProfile,
  },
  academicInfo: {
    ...values.academicInfo,
  },
  guardianInfo: {
    primaryGuardian: {
      ...values.guardianInfo.primaryGuardian,
    },
    secondaryGuardian: {
      ...values.guardianInfo.secondaryGuardian,
    },
  },
  contactInfo: {
    ...values.contactInfo,
  },
  emergencyInfo: {
    ...values.emergencyInfo,
  },
  medicalInfo: {
    allergies: splitCommaValues(values.medicalInfo.allergiesText),
    chronicConditions: splitCommaValues(values.medicalInfo.chronicConditionsText),
    medications: splitCommaValues(values.medicalInfo.medicationsText),
    physicianName: values.medicalInfo.physicianName,
    physicianContact: values.medicalInfo.physicianContact,
    notes: values.medicalInfo.notes,
  },
  documents: values.documents.map((document) => ({
    ...document,
    fileSizeKb: Number(document.fileSizeKb || 0),
  })),
  portalAccess: {
    ...values.portalAccess,
  },
  status: values.status,
  studentStatus: values.studentStatus,
  notes: values.notes,
});

export const updateNestedValue = (current, path, value) => {
  const keys = path.split(".");
  const next = structuredClone(current);
  let pointer = next;

  keys.slice(0, -1).forEach((key) => {
    pointer[key] = pointer[key] ?? {};
    pointer = pointer[key];
  });

  pointer[keys.at(-1)] = value;
  return next;
};

export const validateStudentForm = (values, step) => {
  const errors = {};

  if (step === 0 || step === "all") {
    if (!values.basicProfile.firstName.trim()) {
      errors["basicProfile.firstName"] = "First name is required.";
    }
    if (!values.basicProfile.lastName.trim()) {
      errors["basicProfile.lastName"] = "Last name is required.";
    }
    if (!values.basicProfile.dateOfBirth) {
      errors["basicProfile.dateOfBirth"] = "Date of birth is required.";
    }
    if (!values.academicInfo.admissionNumber.trim()) {
      errors["academicInfo.admissionNumber"] = "Admission number is required.";
    }
    if (!values.academicInfo.rollNumber.trim()) {
      errors["academicInfo.rollNumber"] = "Roll number is required.";
    }
    if (!values.academicInfo.className.trim()) {
      errors["academicInfo.className"] = "Class is required.";
    }
    if (!values.academicInfo.section.trim()) {
      errors["academicInfo.section"] = "Section is required.";
    }
    if (!values.academicInfo.admissionDate) {
      errors["academicInfo.admissionDate"] = "Admission date is required.";
    }
    if (!values.academicInfo.academicYear.trim()) {
      errors["academicInfo.academicYear"] = "Academic year is required.";
    }
  }

  if (step === 1 || step === "all") {
    if (!values.guardianInfo.primaryGuardian.firstName.trim()) {
      errors["guardianInfo.primaryGuardian.firstName"] =
        "Primary guardian first name is required.";
    }
    if (!values.guardianInfo.primaryGuardian.phoneNumber.trim()) {
      errors["guardianInfo.primaryGuardian.phoneNumber"] =
        "Primary guardian phone number is required.";
    }
    if (!values.emergencyInfo.contactName.trim()) {
      errors["emergencyInfo.contactName"] =
        "Emergency contact name is required.";
    }
    if (!values.emergencyInfo.relation.trim()) {
      errors["emergencyInfo.relation"] =
        "Emergency contact relation is required.";
    }
    if (!values.emergencyInfo.phoneNumber.trim()) {
      errors["emergencyInfo.phoneNumber"] =
        "Emergency contact phone number is required.";
    }
  }

  return errors;
};
