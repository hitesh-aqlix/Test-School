import ApartmentRoundedIcon from "@mui/icons-material/ApartmentRounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import ClassRoundedIcon from "@mui/icons-material/ClassRounded";
import EventRoundedIcon from "@mui/icons-material/EventRounded";
import FactCheckRoundedIcon from "@mui/icons-material/FactCheckRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import ViewAgendaRoundedIcon from "@mui/icons-material/ViewAgendaRounded";
import WalletRoundedIcon from "@mui/icons-material/WalletRounded";

const createDefinition = (definition) => definition;

export const masterStatusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const masterSetupDefinitions = {
  classes: createDefinition({
    key: "classes",
    singularLabel: "Class",
    pluralLabel: "Classes",
    title: "Classes",
    group: "Academic Foundation",
    icon: SchoolRoundedIcon,
    navDescription:
      "Manage the school's class structure, grade levels, and ordering.",
    listDescription:
      "Organize the school's class hierarchy, display order, and stream metadata from one place.",
    detailDescription:
      "Review class identifiers, grade mapping, stream tags, and lifecycle status for the selected class record.",
    summaryFields: [
      { path: "metadata.gradeLevel", label: "Grade", type: "number" },
      { path: "metadata.streamName", label: "Stream", type: "text" },
    ],
    sections: [
      {
        title: "Core Details",
        description: "Define the primary class identity used across admissions and academics.",
        fields: [
          { path: "name", label: "Class Name", required: true, placeholder: "Grade 10" },
          { path: "code", label: "Class Code", placeholder: "CLS-10" },
          { path: "shortName", label: "Short Name", placeholder: "X" },
          {
            path: "sortOrder",
            label: "Display Order",
            type: "number",
            placeholder: "10",
          },
          {
            path: "description",
            label: "Description",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Optional notes about the class structure or stream.",
          },
        ],
      },
      {
        title: "Academic Mapping",
        description: "Capture supportive metadata that helps classify the class.",
        fields: [
          {
            path: "metadata.gradeLevel",
            label: "Grade Level",
            type: "number",
            placeholder: "10",
          },
          {
            path: "metadata.streamName",
            label: "Stream Name",
            placeholder: "Science",
          },
        ],
      },
    ],
  }),
  sections: createDefinition({
    key: "sections",
    singularLabel: "Section",
    pluralLabel: "Sections",
    title: "Sections",
    group: "Academic Foundation",
    icon: ViewAgendaRoundedIcon,
    navDescription:
      "Maintain sections mapped to classes, room labels, and active section records.",
    listDescription:
      "Map sections to classes, keep section references clean, and maintain room-level visibility for operations.",
    detailDescription:
      "Inspect class mapping, room labels, section identifiers, and lifecycle status for this section.",
    summaryFields: [
      { path: "metadata.className", label: "Class", type: "text" },
      { path: "metadata.roomLabel", label: "Room", type: "text" },
    ],
    sections: [
      {
        title: "Section Details",
        description: "Set up the section identity and display order used across timetables and attendance.",
        fields: [
          { path: "name", label: "Section Name", required: true, placeholder: "Section A" },
          { path: "code", label: "Section Code", placeholder: "SEC-A" },
          { path: "shortName", label: "Short Name", placeholder: "A" },
          {
            path: "sortOrder",
            label: "Display Order",
            type: "number",
            placeholder: "1",
          },
        ],
      },
      {
        title: "Class Mapping",
        description: "Link the section to the class context it belongs to.",
        fields: [
          {
            path: "metadata.className",
            label: "Mapped Class",
            required: true,
            placeholder: "Grade 10",
          },
          {
            path: "metadata.roomLabel",
            label: "Room Label",
            placeholder: "Block B - Room 204",
          },
          {
            path: "description",
            label: "Notes",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Optional section notes or administrative context.",
          },
        ],
      },
    ],
  }),
  subjects: createDefinition({
    key: "subjects",
    singularLabel: "Subject",
    pluralLabel: "Subjects",
    title: "Subjects",
    group: "Academic Foundation",
    icon: MenuBookRoundedIcon,
    navDescription:
      "Configure subjects, categories, and department alignment for curriculum delivery.",
    listDescription:
      "Keep subject naming, codes, and departmental grouping standardized for academics and exams.",
    detailDescription:
      "Review subject taxonomy, department alignment, and status for this academic subject.",
    summaryFields: [
      { path: "metadata.subjectCategory", label: "Category", type: "text" },
      { path: "metadata.departmentName", label: "Department", type: "text" },
    ],
    sections: [
      {
        title: "Subject Identity",
        description: "Capture the subject name, internal code, and ordering used throughout the ERP.",
        fields: [
          { path: "name", label: "Subject Name", required: true, placeholder: "Physics" },
          { path: "code", label: "Subject Code", placeholder: "SUB-PHY" },
          { path: "shortName", label: "Short Name", placeholder: "PHY" },
          {
            path: "sortOrder",
            label: "Display Order",
            type: "number",
            placeholder: "1",
          },
        ],
      },
      {
        title: "Classification",
        description: "Group the subject for reporting and departmental ownership.",
        fields: [
          {
            path: "metadata.subjectCategory",
            label: "Subject Category",
            placeholder: "Core",
          },
          {
            path: "metadata.departmentName",
            label: "Department",
            placeholder: "Science Department",
          },
          {
            path: "description",
            label: "Description",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Optional details about the subject scope or curriculum usage.",
          },
        ],
      },
    ],
  }),
  "academic-years": createDefinition({
    key: "academic-years",
    singularLabel: "Academic Year",
    pluralLabel: "Academic Years",
    title: "Academic Years",
    group: "Academic Foundation",
    icon: CalendarMonthRoundedIcon,
    navDescription:
      "Manage school session timelines, active year status, and date boundaries.",
    listDescription:
      "Keep academic year ranges, current-session visibility, and operational status aligned for the ERP.",
    detailDescription:
      "Review the active year flag, start and end dates, and lifecycle details for this academic session.",
    summaryFields: [
      { path: "metadata.startDate", label: "Start", type: "date" },
      { path: "metadata.endDate", label: "End", type: "date" },
      { path: "metadata.isCurrent", label: "Current", type: "boolean" },
    ],
    sections: [
      {
        title: "Session Identity",
        description: "Name and code the academic year so it stays consistent across admissions, timetable, and exams.",
        fields: [
          { path: "name", label: "Academic Year Name", required: true, placeholder: "2026-2027" },
          { path: "code", label: "Academic Year Code", placeholder: "AY-2627" },
          { path: "shortName", label: "Short Name", placeholder: "AY 26-27" },
        ],
      },
      {
        title: "Session Window",
        description: "Define the academic year period and whether this is the live operating session.",
        fields: [
          {
            path: "metadata.startDate",
            label: "Start Date",
            type: "date",
            required: true,
          },
          {
            path: "metadata.endDate",
            label: "End Date",
            type: "date",
            required: true,
          },
          {
            path: "metadata.isCurrent",
            label: "Set as Current Academic Year",
            type: "switch",
            fullWidth: true,
          },
          {
            path: "description",
            label: "Description",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Optional notes about this session or rollover details.",
          },
        ],
      },
    ],
  }),
  "fee-types": createDefinition({
    key: "fee-types",
    singularLabel: "Fee Type",
    pluralLabel: "Fee Types",
    title: "Fee Types",
    group: "Finance & Evaluation",
    icon: PaymentsRoundedIcon,
    navDescription:
      "Standardize the fee heads used in billing, receipting, and finance workflows.",
    listDescription:
      "Configure fee type names, ledger references, and recurring frequency labels for billing operations.",
    detailDescription:
      "Inspect fee head configuration, billing cadence metadata, and active status for this fee type.",
    summaryFields: [
      { path: "metadata.frequency", label: "Frequency", type: "text" },
      { path: "metadata.ledgerCode", label: "Ledger", type: "text" },
    ],
    sections: [
      {
        title: "Fee Type Details",
        description: "Capture the billing head identity used across student finance workflows.",
        fields: [
          { path: "name", label: "Fee Type Name", required: true, placeholder: "Tuition Fee" },
          { path: "code", label: "Fee Type Code", placeholder: "FEE-TUI" },
          { path: "shortName", label: "Short Name", placeholder: "Tuition" },
          {
            path: "sortOrder",
            label: "Display Order",
            type: "number",
            placeholder: "1",
          },
        ],
      },
      {
        title: "Billing Metadata",
        description: "Add optional operational labels for finance reporting and reconciliation.",
        fields: [
          {
            path: "metadata.frequency",
            label: "Collection Frequency",
            type: "select",
            options: [
              { value: "", label: "Select frequency" },
              { value: "Monthly", label: "Monthly" },
              { value: "Quarterly", label: "Quarterly" },
              { value: "Annual", label: "Annual" },
              { value: "One-Time", label: "One-Time" },
            ],
          },
          {
            path: "metadata.ledgerCode",
            label: "Ledger Code",
            placeholder: "LDG-1001",
          },
          {
            path: "description",
            label: "Description",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Optional finance notes or internal categorization details.",
          },
        ],
      },
    ],
  }),
  "exam-types": createDefinition({
    key: "exam-types",
    singularLabel: "Exam Type",
    pluralLabel: "Exam Types",
    title: "Exam Types",
    group: "Finance & Evaluation",
    icon: FactCheckRoundedIcon,
    navDescription:
      "Maintain the exam categories used in assessment setup, marks entry, and reports.",
    listDescription:
      "Configure exam types, evaluation weightage, and report labels for assessment workflows.",
    detailDescription:
      "Review weightage, reporting labels, and active status for this exam type.",
    summaryFields: [
      { path: "metadata.weightage", label: "Weightage", type: "number" },
      { path: "metadata.reportLabel", label: "Report Label", type: "text" },
    ],
    sections: [
      {
        title: "Exam Type Details",
        description: "Set up the exam category used in evaluation and result publication.",
        fields: [
          { path: "name", label: "Exam Type Name", required: true, placeholder: "Mid Term" },
          { path: "code", label: "Exam Type Code", placeholder: "EX-MID" },
          { path: "shortName", label: "Short Name", placeholder: "Mid Term" },
          {
            path: "sortOrder",
            label: "Display Order",
            type: "number",
            placeholder: "1",
          },
        ],
      },
      {
        title: "Evaluation Metadata",
        description: "Add supporting details for report cards and assessment structures.",
        fields: [
          {
            path: "metadata.weightage",
            label: "Weightage (%)",
            type: "number",
            placeholder: "40",
          },
          {
            path: "metadata.reportLabel",
            label: "Report Label",
            placeholder: "Mid Term Evaluation",
          },
          {
            path: "description",
            label: "Description",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Optional assessment notes or result publication guidance.",
          },
        ],
      },
    ],
  }),
  departments: createDefinition({
    key: "departments",
    singularLabel: "Department",
    pluralLabel: "Departments",
    title: "Departments",
    group: "People & Operations",
    icon: ApartmentRoundedIcon,
    navDescription:
      "Maintain school departments used across staff structure and reporting.",
    listDescription:
      "Define departments, leadership references, and contact metadata for staff operations.",
    detailDescription:
      "Review department ownership, extension data, and active status for this department.",
    summaryFields: [
      { path: "metadata.departmentHead", label: "Department Head", type: "text" },
      { path: "metadata.officeExtension", label: "Extension", type: "text" },
    ],
    sections: [
      {
        title: "Department Details",
        description: "Set up the department identity used for HR structure and reporting.",
        fields: [
          { path: "name", label: "Department Name", required: true, placeholder: "Science Department" },
          { path: "code", label: "Department Code", placeholder: "DEP-SCI" },
          { path: "shortName", label: "Short Name", placeholder: "Science" },
          {
            path: "sortOrder",
            label: "Display Order",
            type: "number",
            placeholder: "1",
          },
        ],
      },
      {
        title: "Department Metadata",
        description: "Add optional references for operational routing and contact visibility.",
        fields: [
          {
            path: "metadata.departmentHead",
            label: "Department Head",
            placeholder: "Dr. Meera Patel",
          },
          {
            path: "metadata.officeExtension",
            label: "Office Extension",
            placeholder: "204",
          },
          {
            path: "description",
            label: "Description",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Optional notes about the department function or ownership.",
          },
        ],
      },
    ],
  }),
  designations: createDefinition({
    key: "designations",
    singularLabel: "Designation",
    pluralLabel: "Designations",
    title: "Designations",
    group: "People & Operations",
    icon: BadgeRoundedIcon,
    navDescription:
      "Manage staff designations and department alignment for HR workflows.",
    listDescription:
      "Standardize staff titles, rank levels, and department mapping for staff records and reporting.",
    detailDescription:
      "Inspect department mapping, rank level, and active status for this designation.",
    summaryFields: [
      { path: "metadata.departmentName", label: "Department", type: "text" },
      { path: "metadata.rankLevel", label: "Rank", type: "number" },
    ],
    sections: [
      {
        title: "Designation Details",
        description: "Create the designation identity used in staff employment records.",
        fields: [
          { path: "name", label: "Designation Name", required: true, placeholder: "Senior Teacher" },
          { path: "code", label: "Designation Code", placeholder: "DSG-ST" },
          { path: "shortName", label: "Short Name", placeholder: "Sr Teacher" },
          {
            path: "sortOrder",
            label: "Display Order",
            type: "number",
            placeholder: "1",
          },
        ],
      },
      {
        title: "Organization Mapping",
        description: "Add supporting hierarchy details for staff assignment and analytics.",
        fields: [
          {
            path: "metadata.departmentName",
            label: "Department Name",
            placeholder: "Science Department",
          },
          {
            path: "metadata.rankLevel",
            label: "Rank Level",
            type: "number",
            placeholder: "2",
          },
          {
            path: "description",
            label: "Description",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Optional notes about the role scope or seniority level.",
          },
        ],
      },
    ],
  }),
  "payment-modes": createDefinition({
    key: "payment-modes",
    singularLabel: "Payment Mode",
    pluralLabel: "Payment Modes",
    title: "Payment Modes",
    group: "Finance & Evaluation",
    icon: WalletRoundedIcon,
    navDescription:
      "Configure payment channels used for fees, receipts, and cashbook workflows.",
    listDescription:
      "Standardize the payment methods available in finance workflows and internal reporting.",
    detailDescription:
      "Review channel type, settlement notes, and active status for this payment mode.",
    summaryFields: [
      { path: "metadata.channelType", label: "Channel", type: "text" },
      { path: "metadata.settlementWindow", label: "Settlement", type: "text" },
    ],
    sections: [
      {
        title: "Payment Mode Details",
        description: "Add the payment method identity used during collections and receipts.",
        fields: [
          { path: "name", label: "Payment Mode Name", required: true, placeholder: "UPI" },
          { path: "code", label: "Payment Mode Code", placeholder: "PM-UPI" },
          { path: "shortName", label: "Short Name", placeholder: "UPI" },
          {
            path: "sortOrder",
            label: "Display Order",
            type: "number",
            placeholder: "1",
          },
        ],
      },
      {
        title: "Channel Metadata",
        description: "Track how this payment mode is categorized internally.",
        fields: [
          {
            path: "metadata.channelType",
            label: "Channel Type",
            type: "select",
            options: [
              { value: "", label: "Select channel type" },
              { value: "Cash", label: "Cash" },
              { value: "Bank", label: "Bank Transfer" },
              { value: "Card", label: "Card" },
              { value: "UPI", label: "UPI" },
              { value: "Cheque", label: "Cheque" },
            ],
          },
          {
            path: "metadata.settlementWindow",
            label: "Settlement Window",
            placeholder: "Same day",
          },
          {
            path: "description",
            label: "Description",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Optional notes about reconciliation or finance controls.",
          },
        ],
      },
    ],
  }),
  "holiday-types": createDefinition({
    key: "holiday-types",
    singularLabel: "Holiday Type",
    pluralLabel: "Holiday Types",
    title: "Holiday Types",
    group: "People & Operations",
    icon: EventRoundedIcon,
    navDescription:
      "Define holiday categories used in calendar planning and leave communication.",
    listDescription:
      "Maintain holiday labels, categorization, and payroll-safe paid holiday markers.",
    detailDescription:
      "Review holiday category, paid status, and record lifecycle for this holiday type.",
    summaryFields: [
      { path: "metadata.category", label: "Category", type: "text" },
      { path: "metadata.isPaidHoliday", label: "Paid", type: "boolean" },
    ],
    sections: [
      {
        title: "Holiday Type Details",
        description: "Set up the holiday classification used by calendars and notices.",
        fields: [
          { path: "name", label: "Holiday Type Name", required: true, placeholder: "National Holiday" },
          { path: "code", label: "Holiday Type Code", placeholder: "HOL-NAT" },
          { path: "shortName", label: "Short Name", placeholder: "National" },
          {
            path: "sortOrder",
            label: "Display Order",
            type: "number",
            placeholder: "1",
          },
        ],
      },
      {
        title: "Classification",
        description: "Capture how the holiday is used operationally across the school.",
        fields: [
          {
            path: "metadata.category",
            label: "Holiday Category",
            placeholder: "Government",
          },
          {
            path: "metadata.isPaidHoliday",
            label: "Paid Holiday",
            type: "switch",
            fullWidth: true,
          },
          {
            path: "description",
            label: "Description",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Optional notes about usage, payroll effect, or school policy.",
          },
        ],
      },
    ],
  }),
  categories: createDefinition({
    key: "categories",
    singularLabel: "Category",
    pluralLabel: "Categories",
    title: "Categories",
    group: "People & Operations",
    icon: CategoryRoundedIcon,
    navDescription:
      "Maintain category and group labels used across student and operational records.",
    listDescription:
      "Standardize categories with optional group references for reuse in future master-driven modules.",
    detailDescription:
      "Review group alignment, category type, and active status for this category record.",
    summaryFields: [
      { path: "metadata.groupName", label: "Group", type: "text" },
      { path: "metadata.categoryType", label: "Type", type: "text" },
    ],
    sections: [
      {
        title: "Category Details",
        description: "Add category labels that can be reused across student and operational workflows.",
        fields: [
          { path: "name", label: "Category Name", required: true, placeholder: "General" },
          { path: "code", label: "Category Code", placeholder: "CAT-GEN" },
          { path: "shortName", label: "Short Name", placeholder: "General" },
          {
            path: "sortOrder",
            label: "Display Order",
            type: "number",
            placeholder: "1",
          },
        ],
      },
      {
        title: "Grouping",
        description: "Use optional grouping metadata to keep categories scalable for future modules.",
        fields: [
          {
            path: "metadata.groupName",
            label: "Group Name",
            placeholder: "Student Group",
          },
          {
            path: "metadata.categoryType",
            label: "Category Type",
            type: "select",
            options: [
              { value: "", label: "Select category type" },
              { value: "Student", label: "Student" },
              { value: "Staff", label: "Staff" },
              { value: "Finance", label: "Finance" },
              { value: "General", label: "General" },
            ],
          },
          {
            path: "description",
            label: "Description",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Optional notes about how this category or group should be used.",
          },
        ],
      },
    ],
  }),
};

export const masterSetupList = Object.values(masterSetupDefinitions);

export const masterSetupGroups = masterSetupList.reduce((groups, definition) => {
  const existingGroup = groups.find((group) => group.title === definition.group);

  if (existingGroup) {
    existingGroup.items.push(definition);
    return groups;
  }

  groups.push({
    title: definition.group,
    items: [definition],
  });

  return groups;
}, []);

export const getMasterSetupDefinition = (masterKey) =>
  masterSetupDefinitions[masterKey] ?? null;
