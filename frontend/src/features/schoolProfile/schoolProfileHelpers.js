export const schoolProfileStatusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const schoolLogoMaxFileSize = 512 * 1024;

export const schoolLogoAcceptedTypes = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/svg+xml",
];

export const initialSchoolProfileFormValues = {
  schoolName: "",
  logo: "",
  email: "",
  phone: "",
  alternatePhone: "",
  address: "",
  city: "",
  state: "",
  country: "",
  pincode: "",
  affiliationNumber: "",
  registrationNumber: "",
  managementContactName: "",
  managementContactPhone: "",
  academicYearStart: "",
  academicYearEnd: "",
  schoolCode: "",
  website: "",
  status: "active",
};

const normalizeDateInput = (value) => value?.slice?.(0, 10) ?? "";

export const mapSchoolProfileToFormValues = (schoolProfile) => ({
  schoolName: schoolProfile?.schoolName ?? "",
  logo: schoolProfile?.logo ?? "",
  email: schoolProfile?.email ?? "",
  phone: schoolProfile?.phone ?? "",
  alternatePhone: schoolProfile?.alternatePhone ?? "",
  address: schoolProfile?.address ?? "",
  city: schoolProfile?.city ?? "",
  state: schoolProfile?.state ?? "",
  country: schoolProfile?.country ?? "",
  pincode: schoolProfile?.pincode ?? "",
  affiliationNumber: schoolProfile?.affiliationNumber ?? "",
  registrationNumber: schoolProfile?.registrationNumber ?? "",
  managementContactName: schoolProfile?.managementContactName ?? "",
  managementContactPhone: schoolProfile?.managementContactPhone ?? "",
  academicYearStart: normalizeDateInput(schoolProfile?.academicYearStart),
  academicYearEnd: normalizeDateInput(schoolProfile?.academicYearEnd),
  schoolCode: schoolProfile?.schoolCode ?? "",
  website: schoolProfile?.website ?? "",
  status: schoolProfile?.status ?? "active",
});

export const buildSchoolProfilePayload = (values) => ({
  ...values,
});

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidUrl = (value) => {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

export const validateSchoolProfileForm = (values) => {
  const errors = {};

  if (!values.schoolName.trim()) {
    errors.schoolName = "School name is required.";
  }
  if (!values.email.trim()) {
    errors.email = "School email is required.";
  } else if (!emailPattern.test(values.email.trim())) {
    errors.email = "School email must be valid.";
  }
  if (!values.phone.trim()) {
    errors.phone = "School phone is required.";
  }
  if (!values.address.trim()) {
    errors.address = "Address is required.";
  }
  if (!values.city.trim()) {
    errors.city = "City is required.";
  }
  if (!values.state.trim()) {
    errors.state = "State is required.";
  }
  if (!values.country.trim()) {
    errors.country = "Country is required.";
  }
  if (!values.pincode.trim()) {
    errors.pincode = "Pincode is required.";
  }
  if (!values.managementContactName.trim()) {
    errors.managementContactName = "Management contact name is required.";
  }
  if (!values.managementContactPhone.trim()) {
    errors.managementContactPhone = "Management contact phone is required.";
  }
  if (!values.academicYearStart) {
    errors.academicYearStart = "Academic year start date is required.";
  }
  if (!values.academicYearEnd) {
    errors.academicYearEnd = "Academic year end date is required.";
  }
  if (
    values.academicYearStart &&
    values.academicYearEnd &&
    new Date(values.academicYearEnd) < new Date(values.academicYearStart)
  ) {
    errors.academicYearEnd =
      "Academic year end date must be on or after the start date.";
  }
  if (!values.schoolCode.trim()) {
    errors.schoolCode = "School code is required.";
  }
  if (values.website.trim() && !isValidUrl(values.website.trim())) {
    errors.website = "Website must be a valid URL with http or https.";
  }

  return errors;
};
