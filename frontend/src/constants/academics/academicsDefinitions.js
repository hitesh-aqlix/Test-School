import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import EventRoundedIcon from "@mui/icons-material/EventRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";

const createDefinition = (definition) => definition;

export const academicStatusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const academicEntityDefinitions = {
  "subject-assignments": createDefinition({
    key: "subject-assignments",
    singularLabel: "Subject Assignment",
    pluralLabel: "Subject Assignments",
    title: "Subject Assignments",
    group: "Delivery & Allocation",
    icon: MenuBookRoundedIcon,
    studentVisible: true,
    staffCanManage: false,
    navDescription:
      "Map subjects to class and section combinations with academic year context and teacher ownership.",
    listDescription:
      "Maintain curriculum-to-class mappings, weekly load assumptions, and teacher allocation notes.",
    detailDescription:
      "Review subject placement, assigned teacher details, and workload notes for the selected academic mapping.",
    summaryFields: [
      { path: "academicYear", label: "Academic year", type: "text" },
      { path: "className", label: "Class", type: "text" },
      { path: "section", label: "Section", type: "text" },
      { path: "assignedTeacherName", label: "Teacher", type: "text" },
    ],
    sections: [
      {
        title: "Subject Identity",
        description:
          "Capture the curriculum subject and reference labels used in allocation and timetable planning.",
        fields: [
          {
            path: "subjectName",
            label: "Subject Name",
            required: true,
            placeholder: "Physics",
          },
          {
            path: "subjectCode",
            label: "Subject Code",
            placeholder: "PHY-01",
          },
          {
            path: "subjectType",
            label: "Subject Type",
            type: "select",
            options: [
              { value: "", label: "Select type" },
              { value: "Core", label: "Core" },
              { value: "Elective", label: "Elective" },
              { value: "Lab", label: "Lab" },
              { value: "Language", label: "Language" },
            ],
          },
          {
            path: "departmentName",
            label: "Department",
            placeholder: "Science Department",
          },
        ],
      },
      {
        title: "Academic Mapping",
        description:
          "Map the subject to the operational class context and planned teaching load.",
        fields: [
          {
            path: "academicYear",
            label: "Academic Year",
            required: true,
            placeholder: "2026-2027",
          },
          {
            path: "className",
            label: "Class Name",
            required: true,
            placeholder: "Grade 10",
          },
          {
            path: "section",
            label: "Section",
            required: true,
            placeholder: "A",
          },
          {
            path: "assignedTeacherName",
            label: "Assigned Teacher",
            placeholder: "Aarav Mehta",
          },
          {
            path: "assignedTeacherCode",
            label: "Teacher Code",
            placeholder: "EMP-1005",
          },
          {
            path: "periodsPerWeek",
            label: "Periods Per Week",
            type: "number",
            placeholder: "6",
          },
          {
            path: "weeklyLoadHours",
            label: "Weekly Load Hours",
            type: "number",
            placeholder: "5",
          },
          {
            path: "isElective",
            label: "Elective Subject",
            type: "switch",
            fullWidth: true,
          },
          {
            path: "remarks",
            label: "Remarks",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Optional subject allocation notes or delivery instructions.",
          },
        ],
      },
    ],
  }),
  "class-teachers": createDefinition({
    key: "class-teachers",
    singularLabel: "Class Teacher Assignment",
    pluralLabel: "Class Teacher Assignments",
    title: "Class Teacher Assignments",
    group: "Delivery & Allocation",
    icon: BadgeRoundedIcon,
    studentVisible: true,
    staffCanManage: false,
    navDescription:
      "Assign class mentors to class-section combinations with effective date tracking.",
    listDescription:
      "Review class mentor ownership, room references, and academic year coverage from one register.",
    detailDescription:
      "Inspect class teacher assignment metadata, staffing references, and assignment dates.",
    summaryFields: [
      { path: "academicYear", label: "Academic year", type: "text" },
      { path: "className", label: "Class", type: "text" },
      { path: "section", label: "Section", type: "text" },
      { path: "departmentName", label: "Department", type: "text" },
    ],
    sections: [
      {
        title: "Assignment Context",
        description:
          "Define the academic year and classroom context for this homeroom allocation.",
        fields: [
          {
            path: "academicYear",
            label: "Academic Year",
            required: true,
            placeholder: "2026-2027",
          },
          {
            path: "className",
            label: "Class Name",
            required: true,
            placeholder: "Grade 10",
          },
          {
            path: "section",
            label: "Section",
            required: true,
            placeholder: "A",
          },
          {
            path: "roomLabel",
            label: "Room Label",
            placeholder: "Block B - 204",
          },
        ],
      },
      {
        title: "Mentor Ownership",
        description:
          "Capture the teacher identity and effective assignment window for this class.",
        fields: [
          {
            path: "teacherName",
            label: "Teacher Name",
            required: true,
            placeholder: "Aarav Mehta",
          },
          {
            path: "employeeCode",
            label: "Employee Code",
            placeholder: "EMP-1005",
          },
          {
            path: "departmentName",
            label: "Department",
            placeholder: "Science Department",
          },
          {
            path: "designationName",
            label: "Designation",
            placeholder: "Senior Teacher",
          },
          {
            path: "effectiveFrom",
            label: "Effective From",
            type: "date",
            required: true,
          },
          {
            path: "effectiveTo",
            label: "Effective To",
            type: "date",
          },
          {
            path: "isPrimary",
            label: "Primary Class Teacher",
            type: "switch",
            fullWidth: true,
          },
          {
            path: "remarks",
            label: "Remarks",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Optional class mentor notes, support coverage, or transition remarks.",
          },
        ],
      },
    ],
  }),
  "teacher-expertise": createDefinition({
    key: "teacher-expertise",
    singularLabel: "Teacher Expertise Profile",
    pluralLabel: "Teacher Expertise Profiles",
    title: "Teacher Expertise Profiles",
    group: "Delivery & Allocation",
    icon: AutoStoriesRoundedIcon,
    studentVisible: false,
    staffCanManage: false,
    navDescription:
      "Capture subject expertise, class-level comfort, and teaching readiness for academic planning.",
    listDescription:
      "Track teacher expertise tags, preferred sections, and certifications used during allocation decisions.",
    detailDescription:
      "Review the teacher expertise profile with subject strengths, levels, and experience context.",
    summaryFields: [
      { path: "academicYear", label: "Academic year", type: "text" },
      { path: "departmentName", label: "Department", type: "text" },
      { path: "yearsOfExperience", label: "Experience (yrs)", type: "number" },
    ],
    sections: [
      {
        title: "Teacher Identity",
        description:
          "Define which teacher this expertise profile belongs to and the academic year it supports.",
        fields: [
          {
            path: "academicYear",
            label: "Academic Year",
            required: true,
            placeholder: "2026-2027",
          },
          {
            path: "teacherName",
            label: "Teacher Name",
            required: true,
            placeholder: "Aarav Mehta",
          },
          {
            path: "employeeCode",
            label: "Employee Code",
            placeholder: "EMP-1005",
          },
          {
            path: "departmentName",
            label: "Department",
            placeholder: "Science Department",
          },
        ],
      },
      {
        title: "Expertise Mapping",
        description:
          "Document subject strengths, levels, and supportive certifications used in staffing decisions.",
        fields: [
          {
            path: "expertiseSubjects",
            label: "Expertise Subjects",
            type: "array",
            placeholder: "Physics, Chemistry",
            helperText: "Separate subjects with commas.",
          },
          {
            path: "expertiseLevels",
            label: "Expertise Levels",
            type: "array",
            placeholder: "Middle School, Senior Secondary",
            helperText: "Separate levels with commas.",
          },
          {
            path: "classLevels",
            label: "Class Levels",
            type: "array",
            placeholder: "Grade 8, Grade 9, Grade 10",
            helperText: "Separate classes with commas.",
          },
          {
            path: "preferredSections",
            label: "Preferred Sections",
            type: "array",
            placeholder: "A, B",
            helperText: "Separate sections with commas.",
          },
          {
            path: "certifications",
            label: "Certifications",
            type: "array",
            placeholder: "B.Ed, Cambridge Assessment",
            helperText: "Separate certifications with commas.",
          },
          {
            path: "yearsOfExperience",
            label: "Years of Experience",
            type: "number",
            placeholder: "8",
          },
          {
            path: "remarks",
            label: "Remarks",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Optional notes for allocation, mentoring, or academic planning.",
          },
        ],
      },
    ],
  }),
  "academic-events": createDefinition({
    key: "academic-events",
    singularLabel: "Academic Event",
    pluralLabel: "Academic Events",
    title: "Academic Events",
    group: "Calendar & Term Planning",
    icon: CalendarMonthRoundedIcon,
    studentVisible: false,
    staffCanManage: true,
    navDescription:
      "Maintain term events, assessments, enrichment activities, and calendar milestones.",
    listDescription:
      "Plan academic events with audience scope, academic year linkage, and class-specific visibility where needed.",
    detailDescription:
      "Review event scheduling, audience scope, venue, and coordinator metadata for the selected item.",
    summaryFields: [
      { path: "academicYear", label: "Academic year", type: "text" },
      { path: "eventType", label: "Event type", type: "text" },
      { path: "startDate", label: "Starts", type: "date" },
      { path: "audienceScope", label: "Audience", type: "text" },
    ],
    sections: [
      {
        title: "Event Details",
        description:
          "Capture the academic event identity and how it appears on the academic calendar.",
        fields: [
          {
            path: "title",
            label: "Event Title",
            required: true,
            placeholder: "Mid-Term Examination Window",
          },
          {
            path: "eventType",
            label: "Event Type",
            required: true,
            type: "select",
            options: [
              { value: "", label: "Select type" },
              { value: "Exam", label: "Exam" },
              { value: "Orientation", label: "Orientation" },
              { value: "Meeting", label: "Meeting" },
              { value: "Workshop", label: "Workshop" },
              { value: "Competition", label: "Competition" },
              { value: "General", label: "General" },
            ],
          },
          {
            path: "academicYear",
            label: "Academic Year",
            required: true,
            placeholder: "2026-2027",
          },
          {
            path: "eventStatus",
            label: "Event Status",
            type: "select",
            options: [
              { value: "", label: "Select status" },
              { value: "planned", label: "Planned" },
              { value: "scheduled", label: "Scheduled" },
              { value: "completed", label: "Completed" },
              { value: "cancelled", label: "Cancelled" },
            ],
          },
        ],
      },
      {
        title: "Schedule & Scope",
        description:
          "Define the event window and who should see the event across the school.",
        fields: [
          {
            path: "audienceScope",
            label: "Audience Scope",
            required: true,
            type: "select",
            options: [
              { value: "", label: "Select scope" },
              { value: "whole-school", label: "Whole School" },
              { value: "class-section", label: "Class & Section" },
              { value: "staff-only", label: "Staff Only" },
              { value: "students-only", label: "Students Only" },
            ],
          },
          {
            path: "className",
            label: "Class Name",
            placeholder: "Grade 10",
          },
          {
            path: "section",
            label: "Section",
            placeholder: "A",
          },
          {
            path: "startDate",
            label: "Start Date",
            type: "date",
            required: true,
          },
          {
            path: "endDate",
            label: "End Date",
            type: "date",
            required: true,
          },
          {
            path: "allDay",
            label: "All-Day Event",
            type: "switch",
            fullWidth: true,
          },
        ],
      },
      {
        title: "Coordination",
        description:
          "Add planning context, venue details, and support notes for operations and communication.",
        fields: [
          {
            path: "venue",
            label: "Venue",
            placeholder: "Main Auditorium",
          },
          {
            path: "coordinatorName",
            label: "Coordinator Name",
            placeholder: "Aarav Mehta",
          },
          {
            path: "coordinatorRole",
            label: "Coordinator Role",
            placeholder: "Academic Coordinator",
          },
          {
            path: "colorTag",
            label: "Color Tag",
            placeholder: "orange",
          },
          {
            path: "description",
            label: "Description",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Describe the event purpose, scope, and operational expectations.",
          },
          {
            path: "remarks",
            label: "Internal Remarks",
            type: "multiline",
            rows: 3,
            fullWidth: true,
            placeholder: "Optional private remarks for the academic office.",
          },
        ],
      },
    ],
  }),
  "academic-holidays": createDefinition({
    key: "academic-holidays",
    singularLabel: "Academic Holiday",
    pluralLabel: "Academic Holidays",
    title: "Academic Holidays",
    group: "Calendar & Term Planning",
    icon: EventRoundedIcon,
    studentVisible: false,
    staffCanManage: false,
    navDescription:
      "Plan holidays and instructional closures with academic year and scope alignment.",
    listDescription:
      "Keep the academic calendar aligned with school closures, class-specific off days, and paid holiday markers.",
    detailDescription:
      "Review holiday duration, scope, instructional impact, and descriptive notes for the selected calendar item.",
    summaryFields: [
      { path: "academicYear", label: "Academic year", type: "text" },
      { path: "holidayType", label: "Holiday type", type: "text" },
      { path: "startDate", label: "Starts", type: "date" },
      { path: "scope", label: "Scope", type: "text" },
    ],
    sections: [
      {
        title: "Holiday Identity",
        description:
          "Name the holiday record and classify how it should appear in the calendar.",
        fields: [
          {
            path: "title",
            label: "Holiday Title",
            required: true,
            placeholder: "Diwali Break",
          },
          {
            path: "holidayType",
            label: "Holiday Type",
            required: true,
            type: "select",
            options: [
              { value: "", label: "Select type" },
              { value: "Festival", label: "Festival" },
              { value: "National", label: "National" },
              { value: "Vacation", label: "Vacation" },
              { value: "Local", label: "Local" },
              { value: "Administrative", label: "Administrative" },
            ],
          },
          {
            path: "academicYear",
            label: "Academic Year",
            required: true,
            placeholder: "2026-2027",
          },
          {
            path: "scope",
            label: "Scope",
            required: true,
            type: "select",
            options: [
              { value: "", label: "Select scope" },
              { value: "whole-school", label: "Whole School" },
              { value: "class-section", label: "Class & Section" },
            ],
          },
        ],
      },
      {
        title: "Holiday Window",
        description:
          "Define the holiday duration and whether instruction is fully closed during the period.",
        fields: [
          {
            path: "className",
            label: "Class Name",
            placeholder: "Grade 10",
          },
          {
            path: "section",
            label: "Section",
            placeholder: "A",
          },
          {
            path: "startDate",
            label: "Start Date",
            type: "date",
            required: true,
          },
          {
            path: "endDate",
            label: "End Date",
            type: "date",
            required: true,
          },
          {
            path: "isInstructionalClosure",
            label: "Instructional Closure",
            type: "switch",
            fullWidth: true,
          },
          {
            path: "isPaidHoliday",
            label: "Paid Holiday",
            type: "switch",
            fullWidth: true,
          },
        ],
      },
      {
        title: "Description",
        description:
          "Add operational notes for communication, payroll coordination, or academic catch-up planning.",
        fields: [
          {
            path: "description",
            label: "Description",
            type: "multiline",
            rows: 4,
            fullWidth: true,
            placeholder: "Describe the holiday coverage and academic impact.",
          },
          {
            path: "remarks",
            label: "Internal Remarks",
            type: "multiline",
            rows: 3,
            fullWidth: true,
            placeholder: "Optional private remarks for the academic office.",
          },
        ],
      },
    ],
  }),
};

export const academicsEntityList = Object.values(academicEntityDefinitions);

export const academicsEntityGroups = academicsEntityList.reduce(
  (groups, definition) => {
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
  },
  [],
);

export const getAcademicDefinition = (entityKey) =>
  academicEntityDefinitions[entityKey] ?? null;

