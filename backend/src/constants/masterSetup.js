const stringMeta = (label, { required = false, max = 120 } = {}) => ({
  type: "string",
  label,
  required,
  max,
});

const numberMeta = (label, { required = false, min = 0, max = 9999 } = {}) => ({
  type: "number",
  label,
  required,
  min,
  max,
});

const booleanMeta = (label, { required = false } = {}) => ({
  type: "boolean",
  label,
  required,
});

const dateMeta = (label, { required = false } = {}) => ({
  type: "date",
  label,
  required,
});

export const MASTER_STATUS_VALUES = ["active", "inactive"];

export const MASTER_SETUP_DEFINITIONS = Object.freeze({
  classes: {
    key: "classes",
    singularLabel: "Class",
    pluralLabel: "Classes",
    modelName: "MasterClass",
    collectionName: "master_classes",
    defaultSort: { sortOrder: 1, name: 1 },
    metadataFields: {
      gradeLevel: numberMeta("Grade level", { min: 1, max: 20 }),
      streamName: stringMeta("Stream name", { max: 120 }),
    },
  },
  sections: {
    key: "sections",
    singularLabel: "Section",
    pluralLabel: "Sections",
    modelName: "MasterSection",
    collectionName: "master_sections",
    defaultSort: { sortOrder: 1, name: 1 },
    metadataFields: {
      className: stringMeta("Class name", { required: true, max: 120 }),
      roomLabel: stringMeta("Room label", { max: 80 }),
    },
  },
  subjects: {
    key: "subjects",
    singularLabel: "Subject",
    pluralLabel: "Subjects",
    modelName: "MasterSubject",
    collectionName: "master_subjects",
    defaultSort: { name: 1 },
    metadataFields: {
      subjectCategory: stringMeta("Subject category", { max: 100 }),
      departmentName: stringMeta("Department name", { max: 120 }),
    },
  },
  "academic-years": {
    key: "academic-years",
    singularLabel: "Academic Year",
    pluralLabel: "Academic Years",
    modelName: "MasterAcademicYear",
    collectionName: "master_academic_years",
    defaultSort: { "metadata.startDate": -1, name: -1 },
    metadataFields: {
      startDate: dateMeta("Academic year start date", { required: true }),
      endDate: dateMeta("Academic year end date", { required: true }),
      isCurrent: booleanMeta("Current academic year"),
    },
  },
  "fee-types": {
    key: "fee-types",
    singularLabel: "Fee Type",
    pluralLabel: "Fee Types",
    modelName: "MasterFeeType",
    collectionName: "master_fee_types",
    defaultSort: { sortOrder: 1, name: 1 },
    metadataFields: {
      frequency: stringMeta("Fee frequency", { max: 80 }),
      ledgerCode: stringMeta("Ledger code", { max: 50 }),
    },
  },
  "exam-types": {
    key: "exam-types",
    singularLabel: "Exam Type",
    pluralLabel: "Exam Types",
    modelName: "MasterExamType",
    collectionName: "master_exam_types",
    defaultSort: { sortOrder: 1, name: 1 },
    metadataFields: {
      weightage: numberMeta("Weightage", { min: 0, max: 100 }),
      reportLabel: stringMeta("Report label", { max: 120 }),
    },
  },
  departments: {
    key: "departments",
    singularLabel: "Department",
    pluralLabel: "Departments",
    modelName: "MasterDepartment",
    collectionName: "master_departments",
    defaultSort: { name: 1 },
    metadataFields: {
      departmentHead: stringMeta("Department head", { max: 120 }),
      officeExtension: stringMeta("Office extension", { max: 20 }),
    },
  },
  designations: {
    key: "designations",
    singularLabel: "Designation",
    pluralLabel: "Designations",
    modelName: "MasterDesignation",
    collectionName: "master_designations",
    defaultSort: { name: 1 },
    metadataFields: {
      departmentName: stringMeta("Department name", { max: 120 }),
      rankLevel: numberMeta("Rank level", { min: 1, max: 50 }),
    },
  },
  "payment-modes": {
    key: "payment-modes",
    singularLabel: "Payment Mode",
    pluralLabel: "Payment Modes",
    modelName: "MasterPaymentMode",
    collectionName: "master_payment_modes",
    defaultSort: { sortOrder: 1, name: 1 },
    metadataFields: {
      channelType: stringMeta("Channel type", { max: 80 }),
      settlementWindow: stringMeta("Settlement window", { max: 80 }),
    },
  },
  "holiday-types": {
    key: "holiday-types",
    singularLabel: "Holiday Type",
    pluralLabel: "Holiday Types",
    modelName: "MasterHolidayType",
    collectionName: "master_holiday_types",
    defaultSort: { name: 1 },
    metadataFields: {
      category: stringMeta("Holiday category", { max: 80 }),
      isPaidHoliday: booleanMeta("Paid holiday"),
    },
  },
  categories: {
    key: "categories",
    singularLabel: "Category",
    pluralLabel: "Categories",
    modelName: "MasterCategory",
    collectionName: "master_categories",
    defaultSort: { name: 1 },
    metadataFields: {
      groupName: stringMeta("Group name", { max: 120 }),
      categoryType: stringMeta("Category type", { max: 80 }),
    },
  },
});

export const MASTER_SETUP_KEYS = Object.freeze(
  Object.keys(MASTER_SETUP_DEFINITIONS),
);

export const getMasterSetupDefinition = (masterKey) =>
  MASTER_SETUP_DEFINITIONS[masterKey] ?? null;

export const isValidMasterSetupKey = (masterKey) =>
  Boolean(getMasterSetupDefinition(masterKey));
