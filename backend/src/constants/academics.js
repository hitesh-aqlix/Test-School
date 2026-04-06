const createDefinition = (definition) => definition;

export const ACADEMIC_STATUS_VALUES = ["active", "inactive"];
export const ACADEMIC_EVENT_SCOPE_VALUES = [
  "whole-school",
  "class-section",
  "staff-only",
  "students-only",
];
export const ACADEMIC_EVENT_STATUS_VALUES = [
  "planned",
  "scheduled",
  "completed",
  "cancelled",
];
export const ACADEMIC_HOLIDAY_SCOPE_VALUES = [
  "whole-school",
  "class-section",
];

export const academicsEntityDefinitions = {
  "subject-assignments": createDefinition({
    key: "subject-assignments",
    singularLabel: "Subject assignment",
    pluralLabel: "Subject assignments",
    modelName: "SubjectAssignment",
    collectionName: "subject_assignments",
    titleField: "subjectName",
    uniqueFields: ["academicYear", "className", "section", "subjectName"],
    searchFields: [
      "subjectName",
      "subjectCode",
      "subjectType",
      "departmentName",
      "academicYear",
      "className",
      "section",
      "assignedTeacherName",
      "assignedTeacherCode",
    ],
    summaryFields: [
      { field: "academicYear", label: "Academic year" },
      { field: "className", label: "Class" },
      { field: "section", label: "Section" },
      { field: "assignedTeacherName", label: "Teacher" },
    ],
    studentVisible: true,
    staffCanManage: false,
    defaultSort: { updatedAt: -1 },
    fields: {
      subjectName: {
        type: "string",
        label: "Subject name",
        required: true,
        max: 120,
      },
      subjectCode: {
        type: "string",
        label: "Subject code",
        max: 50,
      },
      subjectType: {
        type: "string",
        label: "Subject type",
        max: 50,
      },
      departmentName: {
        type: "string",
        label: "Department name",
        max: 120,
      },
      academicYear: {
        type: "string",
        label: "Academic year",
        required: true,
        max: 40,
      },
      className: {
        type: "string",
        label: "Class name",
        required: true,
        max: 60,
      },
      section: {
        type: "string",
        label: "Section",
        required: true,
        max: 40,
      },
      assignedTeacherName: {
        type: "string",
        label: "Assigned teacher",
        max: 120,
      },
      assignedTeacherCode: {
        type: "string",
        label: "Teacher code",
        max: 60,
      },
      periodsPerWeek: {
        type: "number",
        label: "Periods per week",
        min: 0,
        max: 80,
      },
      weeklyLoadHours: {
        type: "number",
        label: "Weekly load hours",
        min: 0,
        max: 80,
      },
      isElective: {
        type: "boolean",
        label: "Elective subject",
      },
      remarks: {
        type: "string",
        label: "Remarks",
        max: 500,
      },
    },
  }),
  "class-teachers": createDefinition({
    key: "class-teachers",
    singularLabel: "Class teacher assignment",
    pluralLabel: "Class teacher assignments",
    modelName: "ClassTeacherAssignment",
    collectionName: "class_teacher_assignments",
    titleField: "teacherName",
    uniqueFields: ["academicYear", "className", "section"],
    searchFields: [
      "teacherName",
      "employeeCode",
      "departmentName",
      "designationName",
      "academicYear",
      "className",
      "section",
      "roomLabel",
    ],
    summaryFields: [
      { field: "academicYear", label: "Academic year" },
      { field: "className", label: "Class" },
      { field: "section", label: "Section" },
      { field: "departmentName", label: "Department" },
    ],
    studentVisible: true,
    staffCanManage: false,
    defaultSort: { updatedAt: -1 },
    fields: {
      academicYear: {
        type: "string",
        label: "Academic year",
        required: true,
        max: 40,
      },
      className: {
        type: "string",
        label: "Class name",
        required: true,
        max: 60,
      },
      section: {
        type: "string",
        label: "Section",
        required: true,
        max: 40,
      },
      teacherName: {
        type: "string",
        label: "Teacher name",
        required: true,
        max: 120,
      },
      employeeCode: {
        type: "string",
        label: "Employee code",
        max: 60,
      },
      departmentName: {
        type: "string",
        label: "Department name",
        max: 120,
      },
      designationName: {
        type: "string",
        label: "Designation",
        max: 120,
      },
      roomLabel: {
        type: "string",
        label: "Room label",
        max: 100,
      },
      effectiveFrom: {
        type: "date",
        label: "Effective from",
        required: true,
      },
      effectiveTo: {
        type: "date",
        label: "Effective to",
      },
      isPrimary: {
        type: "boolean",
        label: "Primary assignment",
      },
      remarks: {
        type: "string",
        label: "Remarks",
        max: 500,
      },
    },
  }),
  "teacher-expertise": createDefinition({
    key: "teacher-expertise",
    singularLabel: "Teacher expertise profile",
    pluralLabel: "Teacher expertise profiles",
    modelName: "TeacherExpertise",
    collectionName: "teacher_expertise_profiles",
    titleField: "teacherName",
    uniqueFields: ["academicYear", "teacherName", "employeeCode"],
    searchFields: [
      "teacherName",
      "employeeCode",
      "departmentName",
      "expertiseSubjects",
      "expertiseLevels",
      "classLevels",
      "preferredSections",
      "academicYear",
    ],
    summaryFields: [
      { field: "academicYear", label: "Academic year" },
      { field: "departmentName", label: "Department" },
      { field: "yearsOfExperience", label: "Experience (yrs)" },
    ],
    studentVisible: false,
    staffCanManage: false,
    defaultSort: { updatedAt: -1 },
    fields: {
      academicYear: {
        type: "string",
        label: "Academic year",
        required: true,
        max: 40,
      },
      teacherName: {
        type: "string",
        label: "Teacher name",
        required: true,
        max: 120,
      },
      employeeCode: {
        type: "string",
        label: "Employee code",
        max: 60,
      },
      departmentName: {
        type: "string",
        label: "Department name",
        max: 120,
      },
      expertiseSubjects: {
        type: "stringArray",
        label: "Expertise subjects",
        itemMax: 60,
      },
      expertiseLevels: {
        type: "stringArray",
        label: "Expertise levels",
        itemMax: 40,
      },
      classLevels: {
        type: "stringArray",
        label: "Class levels",
        itemMax: 40,
      },
      preferredSections: {
        type: "stringArray",
        label: "Preferred sections",
        itemMax: 40,
      },
      certifications: {
        type: "stringArray",
        label: "Certifications",
        itemMax: 120,
      },
      yearsOfExperience: {
        type: "number",
        label: "Years of experience",
        min: 0,
        max: 50,
      },
      remarks: {
        type: "string",
        label: "Remarks",
        max: 500,
      },
    },
  }),
  "academic-events": createDefinition({
    key: "academic-events",
    singularLabel: "Academic event",
    pluralLabel: "Academic events",
    modelName: "AcademicEvent",
    collectionName: "academic_events",
    titleField: "title",
    uniqueFields: [],
    searchFields: [
      "title",
      "eventType",
      "academicYear",
      "className",
      "section",
      "venue",
      "coordinatorName",
      "coordinatorRole",
      "description",
    ],
    summaryFields: [
      { field: "academicYear", label: "Academic year" },
      { field: "eventType", label: "Event type" },
      { field: "startDate", label: "Starts" },
      { field: "audienceScope", label: "Audience" },
    ],
    studentVisible: false,
    staffCanManage: true,
    defaultSort: { startDate: 1, updatedAt: -1 },
    fields: {
      title: {
        type: "string",
        label: "Event title",
        required: true,
        max: 140,
      },
      eventType: {
        type: "string",
        label: "Event type",
        required: true,
        max: 60,
      },
      audienceScope: {
        type: "string",
        label: "Audience scope",
        required: true,
        options: ACADEMIC_EVENT_SCOPE_VALUES,
      },
      academicYear: {
        type: "string",
        label: "Academic year",
        required: true,
        max: 40,
      },
      className: {
        type: "string",
        label: "Class name",
        max: 60,
      },
      section: {
        type: "string",
        label: "Section",
        max: 40,
      },
      startDate: {
        type: "date",
        label: "Start date",
        required: true,
      },
      endDate: {
        type: "date",
        label: "End date",
        required: true,
      },
      venue: {
        type: "string",
        label: "Venue",
        max: 120,
      },
      coordinatorName: {
        type: "string",
        label: "Coordinator name",
        max: 120,
      },
      coordinatorRole: {
        type: "string",
        label: "Coordinator role",
        max: 80,
      },
      description: {
        type: "string",
        label: "Description",
        max: 800,
      },
      allDay: {
        type: "boolean",
        label: "All-day event",
      },
      colorTag: {
        type: "string",
        label: "Color tag",
        max: 30,
      },
      eventStatus: {
        type: "string",
        label: "Event status",
        options: ACADEMIC_EVENT_STATUS_VALUES,
      },
      remarks: {
        type: "string",
        label: "Remarks",
        max: 500,
      },
    },
  }),
  "academic-holidays": createDefinition({
    key: "academic-holidays",
    singularLabel: "Academic holiday",
    pluralLabel: "Academic holidays",
    modelName: "AcademicHoliday",
    collectionName: "academic_holidays",
    titleField: "title",
    uniqueFields: [],
    searchFields: [
      "title",
      "holidayType",
      "scope",
      "academicYear",
      "className",
      "section",
      "description",
    ],
    summaryFields: [
      { field: "academicYear", label: "Academic year" },
      { field: "holidayType", label: "Holiday type" },
      { field: "startDate", label: "Starts" },
      { field: "scope", label: "Scope" },
    ],
    studentVisible: false,
    staffCanManage: false,
    defaultSort: { startDate: 1, updatedAt: -1 },
    fields: {
      title: {
        type: "string",
        label: "Holiday title",
        required: true,
        max: 140,
      },
      holidayType: {
        type: "string",
        label: "Holiday type",
        required: true,
        max: 80,
      },
      scope: {
        type: "string",
        label: "Scope",
        required: true,
        options: ACADEMIC_HOLIDAY_SCOPE_VALUES,
      },
      academicYear: {
        type: "string",
        label: "Academic year",
        required: true,
        max: 40,
      },
      className: {
        type: "string",
        label: "Class name",
        max: 60,
      },
      section: {
        type: "string",
        label: "Section",
        max: 40,
      },
      startDate: {
        type: "date",
        label: "Start date",
        required: true,
      },
      endDate: {
        type: "date",
        label: "End date",
        required: true,
      },
      isInstructionalClosure: {
        type: "boolean",
        label: "Instructional closure",
      },
      isPaidHoliday: {
        type: "boolean",
        label: "Paid holiday",
      },
      description: {
        type: "string",
        label: "Description",
        max: 800,
      },
      remarks: {
        type: "string",
        label: "Remarks",
        max: 500,
      },
    },
  }),
};

export const ACADEMICS_ENTITY_KEYS = Object.keys(academicsEntityDefinitions);

export const STAFF_MUTABLE_ACADEMICS_KEYS = ACADEMICS_ENTITY_KEYS.filter(
  (entityKey) => academicsEntityDefinitions[entityKey].staffCanManage,
);

export const STUDENT_VISIBLE_ACADEMICS_KEYS = ACADEMICS_ENTITY_KEYS.filter(
  (entityKey) => academicsEntityDefinitions[entityKey].studentVisible,
);

export const getAcademicsEntityDefinition = (entityKey) =>
  academicsEntityDefinitions[entityKey] ?? null;

