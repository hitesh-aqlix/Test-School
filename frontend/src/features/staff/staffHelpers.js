export const defaultStaffFilters = {
  search: "",
  status: "active",
  department: "",
  designation: "",
};

export const recordStatusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const employmentTypeOptions = [
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "visiting", label: "Visiting" },
];

export const initialStaffFormValues = {
  basicProfile: {
    firstName: "",
    middleName: "",
    lastName: "",
    photoUrl: "",
  },
  employmentInfo: {
    employeeCode: "",
    department: "",
    designation: "",
    joiningDate: "",
    employmentType: "full-time",
  },
  contactInfo: {
    email: "",
    phoneNumber: "",
    alternativePhoneNumber: "",
    address: "",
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
  },
  qualifications: [],
  bankInfo: {
    bankName: "",
    accountHolderName: "",
    accountNumberMasked: "",
    ifscCode: "",
    branchName: "",
    upiId: "",
  },
  status: "active",
  notes: "",
};

export const createQualificationEntry = () => ({
  qualification: "",
  specialization: "",
  institution: "",
  yearOfPassing: "",
  score: "",
});

export const mapStaffToFormValues = (staff) => ({
  basicProfile: {
    firstName: staff.basicProfile?.firstName ?? "",
    middleName: staff.basicProfile?.middleName ?? "",
    lastName: staff.basicProfile?.lastName ?? "",
    photoUrl: staff.basicProfile?.photoUrl ?? "",
  },
  employmentInfo: {
    employeeCode: staff.employmentInfo?.employeeCode ?? "",
    department: staff.employmentInfo?.department ?? "",
    designation: staff.employmentInfo?.designation ?? "",
    joiningDate: staff.employmentInfo?.joiningDate?.slice?.(0, 10) ?? "",
    employmentType: staff.employmentInfo?.employmentType ?? "full-time",
  },
  contactInfo: {
    email: staff.contactInfo?.email ?? "",
    phoneNumber: staff.contactInfo?.phoneNumber ?? "",
    alternativePhoneNumber: staff.contactInfo?.alternativePhoneNumber ?? "",
    address: staff.contactInfo?.address ?? "",
    city: staff.contactInfo?.city ?? "",
    state: staff.contactInfo?.state ?? "",
    postalCode: staff.contactInfo?.postalCode ?? "",
    country: staff.contactInfo?.country ?? "",
  },
  emergencyInfo: {
    contactName: staff.emergencyInfo?.contactName ?? "",
    relation: staff.emergencyInfo?.relation ?? "",
    phoneNumber: staff.emergencyInfo?.phoneNumber ?? "",
    alternativePhoneNumber: staff.emergencyInfo?.alternativePhoneNumber ?? "",
  },
  qualifications: staff.qualifications ?? [],
  bankInfo: {
    bankName: staff.bankInfo?.bankName ?? "",
    accountHolderName: staff.bankInfo?.accountHolderName ?? "",
    accountNumberMasked: staff.bankInfo?.accountNumberMasked ?? "",
    ifscCode: staff.bankInfo?.ifscCode ?? "",
    branchName: staff.bankInfo?.branchName ?? "",
    upiId: staff.bankInfo?.upiId ?? "",
  },
  status: staff.status ?? "active",
  notes: staff.notes ?? "",
});

export const buildStaffPayload = (values) => ({
  basicProfile: {
    ...values.basicProfile,
  },
  employmentInfo: {
    ...values.employmentInfo,
  },
  contactInfo: {
    ...values.contactInfo,
  },
  emergencyInfo: {
    ...values.emergencyInfo,
  },
  qualifications: values.qualifications.map((qualification) => ({
    ...qualification,
  })),
  bankInfo: {
    ...values.bankInfo,
  },
  status: values.status,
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

export const validateStaffForm = (values, step) => {
  const errors = {};

  if (step === 0 || step === "all") {
    if (!values.basicProfile.firstName.trim()) {
      errors["basicProfile.firstName"] = "First name is required.";
    }
    if (!values.basicProfile.lastName.trim()) {
      errors["basicProfile.lastName"] = "Last name is required.";
    }
    if (!values.employmentInfo.employeeCode.trim()) {
      errors["employmentInfo.employeeCode"] = "Employee code is required.";
    }
    if (!values.employmentInfo.department.trim()) {
      errors["employmentInfo.department"] = "Department is required.";
    }
    if (!values.employmentInfo.designation.trim()) {
      errors["employmentInfo.designation"] = "Designation is required.";
    }
    if (!values.employmentInfo.joiningDate) {
      errors["employmentInfo.joiningDate"] = "Joining date is required.";
    }
  }

  if (step === 1 || step === "all") {
    if (!values.contactInfo.email.trim()) {
      errors["contactInfo.email"] = "Email is required.";
    }
    if (!values.contactInfo.phoneNumber.trim()) {
      errors["contactInfo.phoneNumber"] = "Phone number is required.";
    }
    if (!values.emergencyInfo.contactName.trim()) {
      errors["emergencyInfo.contactName"] =
        "Emergency contact name is required.";
    }
    if (!values.emergencyInfo.relation.trim()) {
      errors["emergencyInfo.relation"] = "Emergency relation is required.";
    }
    if (!values.emergencyInfo.phoneNumber.trim()) {
      errors["emergencyInfo.phoneNumber"] =
        "Emergency phone number is required.";
    }
  }

  return errors;
};
