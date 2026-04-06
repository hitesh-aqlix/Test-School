import AcademicsLandingPage from "../pages/academics/AcademicsLandingPage";
import AcademicRecordDetailPage from "../pages/academics/AcademicRecordDetailPage";
import AcademicRecordFormPage from "../pages/academics/AcademicRecordFormPage";
import AcademicRecordListPage from "../pages/academics/AcademicRecordListPage";
import StudentAcademicsPage from "../pages/academics/StudentAcademicsPage";
import AttendanceDashboardPage from "../pages/attendance/AttendanceDashboardPage";
import AttendanceMarkPage from "../pages/attendance/AttendanceMarkPage";
import AttendanceReportsPage from "../pages/attendance/AttendanceReportsPage";
import StudentAttendanceHistoryPage from "../pages/attendance/StudentAttendanceHistoryPage";
import StudentSelfAttendancePage from "../pages/attendance/StudentSelfAttendancePage";
import AnnouncementDetailPage from "../pages/communication/AnnouncementDetailPage";
import AnnouncementFormPage from "../pages/communication/AnnouncementFormPage";
import CommunicationCenterPage from "../pages/communication/CommunicationCenterPage";
import NotificationCenterPage from "../pages/communication/NotificationCenterPage";
import CashbookListPage from "../pages/expenses/CashbookListPage";
import DashboardOverviewPage from "../pages/DashboardOverviewPage";
import ExpenseCategoryFormPage from "../pages/expenses/ExpenseCategoryFormPage";
import ExpenseCategoryListPage from "../pages/expenses/ExpenseCategoryListPage";
import ExpenseEntryDetailPage from "../pages/expenses/ExpenseEntryDetailPage";
import ExpenseEntryFormPage from "../pages/expenses/ExpenseEntryFormPage";
import ExpenseEntryListPage from "../pages/expenses/ExpenseEntryListPage";
import ExpensePartyFormPage from "../pages/expenses/ExpensePartyFormPage";
import ExpensePartyListPage from "../pages/expenses/ExpensePartyListPage";
import ExpensesDashboardPage from "../pages/expenses/ExpensesDashboardPage";
import ClassResultsPage from "../pages/exams/ClassResultsPage";
import ExamsDashboardPage from "../pages/exams/ExamsDashboardPage";
import ExamResultDetailPage from "../pages/exams/ExamResultDetailPage";
import ExamScheduleDetailPage from "../pages/exams/ExamScheduleDetailPage";
import ExamScheduleFormPage from "../pages/exams/ExamScheduleFormPage";
import ExamScheduleListPage from "../pages/exams/ExamScheduleListPage";
import MarksEntryPage from "../pages/exams/MarksEntryPage";
import StudentSelfResultsPage from "../pages/exams/StudentSelfResultsPage";
import FeeAssignmentFormPage from "../pages/fees/FeeAssignmentFormPage";
import FeeAssignmentListPage from "../pages/fees/FeeAssignmentListPage";
import FeeCollectionPage from "../pages/fees/FeeCollectionPage";
import FeesDashboardPage from "../pages/fees/FeesDashboardPage";
import FeeStructureFormPage from "../pages/fees/FeeStructureFormPage";
import FeeStructureListPage from "../pages/fees/FeeStructureListPage";
import PendingFeeReportPage from "../pages/fees/PendingFeeReportPage";
import ModulePlaceholderPage from "../pages/ModulePlaceholderPage";
import MasterRecordDetailPage from "../pages/masterSetup/MasterRecordDetailPage";
import MasterRecordFormPage from "../pages/masterSetup/MasterRecordFormPage";
import MasterRecordListPage from "../pages/masterSetup/MasterRecordListPage";
import MasterSetupLandingPage from "../pages/masterSetup/MasterSetupLandingPage";
import ReportsPage from "../pages/reports/ReportsPage";
import StudentSummaryPage from "../pages/reports/StudentSummaryPage";
import StaffSummaryPage from "../pages/reports/StaffSummaryPage";
import AttendanceSummaryPage from "../pages/reports/AttendanceSummaryPage";
import FeeSummaryPage from "../pages/reports/FeeSummaryPage";
import ExamSummaryPage from "../pages/reports/ExamSummaryPage";
import TransportSummaryPage from "../pages/reports/TransportSummaryPage";
import SchoolProfileDetailPage from "../pages/schoolProfile/SchoolProfileDetailPage";
import SchoolProfileFormPage from "../pages/schoolProfile/SchoolProfileFormPage";
import SettingsPage from "../pages/settings/SettingsPage";
import AppSettingsPage from "../pages/settings/AppSettingsPage";
import ProfilePage from "../pages/settings/ProfilePage";
import ChangePasswordPage from "../pages/settings/ChangePasswordPage";
import AuditLogsPage from "../pages/settings/AuditLogsPage";
import AcademicYearSettingsPage from "../pages/settings/AcademicYearSettingsPage";
import StaffDetailPage from "../pages/staff/StaffDetailPage";
import StaffFormPage from "../pages/staff/StaffFormPage";
import StaffListPage from "../pages/staff/StaffListPage";
import StudentFeeLedgerPage from "../pages/fees/StudentFeeLedgerPage";
import StudentSelfFeePage from "../pages/fees/StudentSelfFeePage";
import StudentDetailPage from "../pages/students/StudentDetailPage";
import StudentFormPage from "../pages/students/StudentFormPage";
import StudentListPage from "../pages/students/StudentListPage";
import ClassTimetableDetailPage from "../pages/timetable/ClassTimetableDetailPage";
import ClassTimetableFormPage from "../pages/timetable/ClassTimetableFormPage";
import ClassTimetableListPage from "../pages/timetable/ClassTimetableListPage";
import PeriodMasterDetailPage from "../pages/timetable/PeriodMasterDetailPage";
import PeriodMasterFormPage from "../pages/timetable/PeriodMasterFormPage";
import PeriodMasterListPage from "../pages/timetable/PeriodMasterListPage";
import StudentTimetablePage from "../pages/timetable/StudentTimetablePage";
import TeacherTimetablePage from "../pages/timetable/TeacherTimetablePage";
import TimetableLandingPage from "../pages/timetable/TimetableLandingPage";
import TransportAssignmentPage from "../pages/transport/TransportAssignmentPage";
import TransportCatalogPage from "../pages/transport/TransportCatalogPage";
import TransportDashboardPage from "../pages/transport/TransportDashboardPage";
import TransportRouteDetailPage from "../pages/transport/TransportRouteDetailPage";
import TransportRouteFormPage from "../pages/transport/TransportRouteFormPage";
import TransportRouteListPage from "../pages/transport/TransportRouteListPage";
import StudentSelfTransportPage from "../pages/transport/StudentSelfTransportPage";
import {
  appModules,
  getModuleByKey,
} from "../constants/navigation/navigationConfig";
import { PERMISSIONS } from "../constants/permissions";
import { ROLES } from "../constants/roles";

const componentByModuleKey = {
  "admin-academics": AcademicsLandingPage,
  "admin-attendance": AttendanceDashboardPage,
  "admin-communication": CommunicationCenterPage,
  "admin-expenses": ExpensesDashboardPage,
  "admin-exams": ExamsDashboardPage,
  "admin-fees": FeesDashboardPage,
  "admin-master-setup": MasterSetupLandingPage,
  "admin-school-profile": SchoolProfileDetailPage,
  "admin-settings": SettingsPage,
  "admin-staff": StaffListPage,
  "admin-transport": TransportDashboardPage,
  "staff-academics": AcademicsLandingPage,
  "staff-attendance": AttendanceDashboardPage,
  "staff-communication": CommunicationCenterPage,
  "staff-expenses": ExpensesDashboardPage,
  "staff-fees": FeesDashboardPage,
  "staff-marks": ExamsDashboardPage,
  "staff-school-profile": SchoolProfileDetailPage,
  "staff-master-setup": MasterSetupLandingPage,
  "staff-profile": StaffDetailPage,
  "staff-transport": TransportDashboardPage,
  "admin-timetable": TimetableLandingPage,
  "staff-timetable": TeacherTimetablePage,
  "admin-students": StudentListPage,
  "staff-students": StudentListPage,
  "student-academics": StudentAcademicsPage,
  "student-attendance": StudentSelfAttendancePage,
  "student-fees": StudentSelfFeePage,
  "student-notifications": NotificationCenterPage,
  "student-profile": StudentDetailPage,
  "student-results": StudentSelfResultsPage,
  "student-timetable": StudentTimetablePage,
  "student-transport": StudentSelfTransportPage,
};

const buildModuleRoute = (module) => ({
  ...module,
  basePath: `/${module.path}`,
  allowedRoles: module.roles,
  requiredPermissions: module.requiredPermissions ?? module.permissions ?? [],
  selfProfile: module.key === "staff-profile" || module.key === "student-profile",
  Component:
    componentByModuleKey[module.key] ??
    (module.kind === "overview" ? DashboardOverviewPage : ModulePlaceholderPage),
});

const adminAttendanceModule = getModuleByKey("admin-attendance");
const adminAcademicsModule = getModuleByKey("admin-academics");
const adminCommunicationModule = getModuleByKey("admin-communication");
const adminExpensesModule = getModuleByKey("admin-expenses");
const adminExamsModule = getModuleByKey("admin-exams");
const adminSchoolProfileModule = getModuleByKey("admin-school-profile");
const adminMasterSetupModule = getModuleByKey("admin-master-setup");
const adminFeesModule = getModuleByKey("admin-fees");
const adminStaffModule = getModuleByKey("admin-staff");
const adminStudentsModule = getModuleByKey("admin-students");
const adminTimetableModule = getModuleByKey("admin-timetable");
const adminTransportModule = getModuleByKey("admin-transport");
const staffAcademicsModule = getModuleByKey("staff-academics");
const staffAttendanceModule = getModuleByKey("staff-attendance");
const staffCommunicationModule = getModuleByKey("staff-communication");
const staffExpensesModule = getModuleByKey("staff-expenses");
const staffFeesModule = getModuleByKey("staff-fees");
const staffMasterSetupModule = getModuleByKey("staff-master-setup");
const staffMarksModule = getModuleByKey("staff-marks");
const staffStudentsModule = getModuleByKey("staff-students");
const staffTransportModule = getModuleByKey("staff-transport");
const studentResultsModule = getModuleByKey("student-results");

const buildAcademicCrudRoutes = ({ scope, module, role }) => [
  {
    key: `${scope}-academics-records`,
    path: `${scope}/academics/:entityKey`,
    title: "Academic Records",
    description:
      "Review structured academic mappings, allocations, and calendar-ready records from a shared workspace.",
    section: module.section,
    basePath: `/${scope}/academics`,
    navKey: module.key,
    allowedRoles: [role],
    requiredPermissions: [],
    Component: AcademicRecordListPage,
  },
  {
    key: `${scope}-academics-create`,
    path: `${scope}/academics/:entityKey/new`,
    title: "Create Academic Record",
    description:
      "Add a new academic configuration record while preserving class, teacher, and calendar consistency.",
    section: module.section,
    basePath: `/${scope}/academics`,
    navKey: module.key,
    allowedRoles: [role],
    requiredPermissions: [],
    Component: AcademicRecordFormPage,
  },
  {
    key: `${scope}-academics-detail`,
    path: `${scope}/academics/:entityKey/:recordId`,
    title: "Academic Record Detail",
    description:
      "Review the selected academic record in a structured detail view with summary and audit context.",
    section: module.section,
    basePath: `/${scope}/academics`,
    navKey: module.key,
    allowedRoles: [role],
    requiredPermissions: [],
    Component: AcademicRecordDetailPage,
  },
  {
    key: `${scope}-academics-edit`,
    path: `${scope}/academics/:entityKey/:recordId/edit`,
    title: "Edit Academic Record",
    description:
      "Update the selected academic record while preserving the module's shared data model and workflow consistency.",
    section: module.section,
    basePath: `/${scope}/academics`,
    navKey: module.key,
    allowedRoles: [role],
    requiredPermissions: [],
    Component: AcademicRecordFormPage,
  },
];

export const privateAppRoutes = [
  ...appModules.map(buildModuleRoute),
  ...buildAcademicCrudRoutes({
    scope: "admin",
    module: adminAcademicsModule,
    role: ROLES.ADMIN,
  }),
  {
    key: "admin-attendance-mark",
    path: "admin/attendance/mark",
    title: "Mark Attendance",
    description:
      "Capture student and staff attendance while preserving clean date-based attendance registers.",
    section: adminAttendanceModule.section,
    basePath: "/admin/attendance",
    navKey: adminAttendanceModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: AttendanceMarkPage,
  },
  {
    key: "admin-attendance-reports",
    path: "admin/attendance/reports",
    title: "Attendance Reports",
    description:
      "Review attendance by date, class, and staff list with history and exception tracking.",
    section: adminAttendanceModule.section,
    basePath: "/admin/attendance",
    navKey: adminAttendanceModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: AttendanceReportsPage,
  },
  {
    key: "admin-attendance-student-history",
    path: "admin/attendance/students/:studentId",
    title: "Student Attendance History",
    description:
      "Inspect monthly attendance structure and recent attendance records for the selected student.",
    section: adminAttendanceModule.section,
    basePath: "/admin/attendance",
    navKey: adminAttendanceModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: StudentAttendanceHistoryPage,
  },
  {
    key: "admin-communication-create",
    path: "admin/communication/new",
    title: "Create Announcement",
    description:
      "Create a role-aware or targeted announcement with dashboard alert visibility and delivery-ready channel settings.",
    section: adminCommunicationModule.section,
    basePath: "/admin/communication",
    navKey: adminCommunicationModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: AnnouncementFormPage,
  },
  {
    key: "admin-communication-detail",
    path: "admin/communication/:announcementId",
    title: "Announcement Detail",
    description:
      "Review the full announcement payload, audience targeting, and notification delivery summary.",
    section: adminCommunicationModule.section,
    basePath: "/admin/communication",
    navKey: adminCommunicationModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: AnnouncementDetailPage,
  },
  {
    key: "admin-communication-edit",
    path: "admin/communication/:announcementId/edit",
    title: "Edit Announcement",
    description:
      "Update the selected announcement while preserving targeted audience and notification delivery alignment.",
    section: adminCommunicationModule.section,
    basePath: "/admin/communication",
    navKey: adminCommunicationModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: AnnouncementFormPage,
  },
  {
    key: "admin-exams-schedules",
    path: "admin/exams/schedules",
    title: "Exam Schedules",
    description:
      "Review published and draft exam schedules across class, section, and academic year combinations.",
    section: adminExamsModule.section,
    basePath: "/admin/exams",
    navKey: adminExamsModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExamScheduleListPage,
  },
  {
    key: "admin-exams-schedules-create",
    path: "admin/exams/schedules/new",
    title: "Create Exam Schedule",
    description:
      "Configure the exam plan, subject schedule, and marks structure for the selected class and section.",
    section: adminExamsModule.section,
    basePath: "/admin/exams",
    navKey: adminExamsModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExamScheduleFormPage,
  },
  {
    key: "admin-exams-schedules-detail",
    path: "admin/exams/schedules/:scheduleId",
    title: "Exam Schedule Detail",
    description:
      "Inspect subject-wise slots, teacher allocation, and marks configuration for the selected exam schedule.",
    section: adminExamsModule.section,
    basePath: "/admin/exams",
    navKey: adminExamsModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExamScheduleDetailPage,
  },
  {
    key: "admin-exams-schedules-edit",
    path: "admin/exams/schedules/:scheduleId/edit",
    title: "Edit Exam Schedule",
    description:
      "Update the current exam plan while preserving class-level exam and result continuity.",
    section: adminExamsModule.section,
    basePath: "/admin/exams",
    navKey: adminExamsModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExamScheduleFormPage,
  },
  {
    key: "admin-exams-marks",
    path: "admin/exams/marks",
    title: "Marks Entry",
    description:
      "Load subject-wise registers and publish student marks from the assessment workspace.",
    section: adminExamsModule.section,
    basePath: "/admin/exams",
    navKey: adminExamsModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: MarksEntryPage,
  },
  {
    key: "admin-exams-results",
    path: "admin/exams/results",
    title: "Class Results",
    description:
      "Review result sheets, rankings, and publication status across exam schedules.",
    section: adminExamsModule.section,
    basePath: "/admin/exams",
    navKey: adminExamsModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ClassResultsPage,
  },
  {
    key: "admin-exams-results-detail",
    path: "admin/exams/results/:resultId",
    title: "Exam Result Detail",
    description:
      "Inspect the selected student result with subject-level marks and summary insights.",
    section: adminExamsModule.section,
    basePath: "/admin/exams/results",
    navKey: adminExamsModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExamResultDetailPage,
  },
  {
    key: "admin-master-setup-records",
    path: "admin/master-setup/:masterKey",
    title: "Master Records",
    description:
      "Review and manage the selected master record directory from a shared operational screen.",
    section: adminMasterSetupModule.section,
    basePath: "/admin/master-setup",
    navKey: adminMasterSetupModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: MasterRecordListPage,
  },
  {
    key: "admin-master-setup-create",
    path: "admin/master-setup/:masterKey/new",
    title: "Create Master Record",
    description:
      "Add a new master record while preserving shared ERP reference integrity.",
    section: adminMasterSetupModule.section,
    basePath: "/admin/master-setup",
    navKey: adminMasterSetupModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: MasterRecordFormPage,
  },
  {
    key: "admin-master-setup-detail",
    path: "admin/master-setup/:masterKey/:recordId",
    title: "Master Record Detail",
    description:
      "Review the selected master record and its operational metadata in a structured detail view.",
    section: adminMasterSetupModule.section,
    basePath: "/admin/master-setup",
    navKey: adminMasterSetupModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: MasterRecordDetailPage,
  },
  {
    key: "admin-master-setup-edit",
    path: "admin/master-setup/:masterKey/:recordId/edit",
    title: "Edit Master Record",
    description:
      "Update the selected master record while keeping configuration rules and naming consistent.",
    section: adminMasterSetupModule.section,
    basePath: "/admin/master-setup",
    navKey: adminMasterSetupModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: MasterRecordFormPage,
  },
  {
    key: "admin-school-profile-create",
    path: "admin/school-profile/new",
    title: "Create School Profile",
    description:
      "Configure the school identity, academic year, contact information, and registration references for the ERP workspace.",
    section: adminSchoolProfileModule.section,
    basePath: "/admin/school-profile",
    navKey: adminSchoolProfileModule.key,
    mode: "create",
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: SchoolProfileFormPage,
  },
  {
    key: "admin-school-profile-edit",
    path: "admin/school-profile/edit",
    title: "Edit School Profile",
    description:
      "Update branding, academic year dates, school contact channels, and administrative metadata.",
    section: adminSchoolProfileModule.section,
    basePath: "/admin/school-profile",
    navKey: adminSchoolProfileModule.key,
    mode: "edit",
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: SchoolProfileFormPage,
  },
  {
    key: "admin-staff-create",
    path: "admin/staff/new",
    title: "Add Staff Member",
    description:
      "Create a staff profile with employment, qualification, contact, and bank metadata.",
    section: adminStaffModule.section,
    basePath: "/admin/staff",
    navKey: adminStaffModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: StaffFormPage,
  },
  {
    key: "admin-staff-detail",
    path: "admin/staff/:staffId",
    title: "Staff Profile",
    description:
      "Review employment assignment, qualifications, contact details, and operational status for the selected staff member.",
    section: adminStaffModule.section,
    basePath: "/admin/staff",
    navKey: adminStaffModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: StaffDetailPage,
  },
  {
    key: "admin-staff-edit",
    path: "admin/staff/:staffId/edit",
    title: "Edit Staff Member",
    description:
      "Update staff profile details, employment metadata, and administrative notes.",
    section: adminStaffModule.section,
    basePath: "/admin/staff",
    navKey: adminStaffModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: StaffFormPage,
  },
  {
    key: "admin-students-create",
    path: "admin/students/new",
    title: "Student Admission",
    description:
      "Capture admission, guardian, medical, and portal metadata for a new student record.",
    section: adminStudentsModule.section,
    basePath: "/admin/students",
    navKey: adminStudentsModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: StudentFormPage,
  },
  {
    key: "admin-students-detail",
    path: "admin/students/:studentId",
    title: "Student Profile",
    description:
      "Review academic placement, guardians, medical information, documents, and audit history.",
    section: adminStudentsModule.section,
    basePath: "/admin/students",
    navKey: adminStudentsModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: StudentDetailPage,
  },
  {
    key: "admin-students-edit",
    path: "admin/students/:studentId/edit",
    title: "Edit Student",
    description:
      "Update profile, admission, guardian, and school lifecycle information for the selected student.",
    section: adminStudentsModule.section,
    basePath: "/admin/students",
    navKey: adminStudentsModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: StudentFormPage,
  },
  {
    key: "admin-fees-structures",
    path: "admin/fees/structures",
    title: "Fee Structures",
    description:
      "Review reusable finance templates before assigning them to students.",
    section: adminFeesModule.section,
    basePath: "/admin/fees",
    navKey: adminFeesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: FeeStructureListPage,
  },
  {
    key: "admin-fees-structures-create",
    path: "admin/fees/structures/new",
    title: "Create Fee Structure",
    description:
      "Configure a reusable fee structure with finance-ready fee heads and due dates.",
    section: adminFeesModule.section,
    basePath: "/admin/fees",
    navKey: adminFeesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: FeeStructureFormPage,
  },
  {
    key: "admin-fees-structures-edit",
    path: "admin/fees/structures/:structureId/edit",
    title: "Edit Fee Structure",
    description:
      "Update a reusable fee structure while keeping assignment templates consistent.",
    section: adminFeesModule.section,
    basePath: "/admin/fees",
    navKey: adminFeesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: FeeStructureFormPage,
  },
  {
    key: "admin-fees-assignments",
    path: "admin/fees/assignments",
    title: "Fee Assignments",
    description:
      "Manage student-wise fee assignments, balances, and collection readiness.",
    section: adminFeesModule.section,
    basePath: "/admin/fees",
    navKey: adminFeesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: FeeAssignmentListPage,
  },
  {
    key: "admin-fees-assignments-create",
    path: "admin/fees/assignments/new",
    title: "Assign Student Fee",
    description:
      "Create a student fee assignment from a structure or a custom fee breakdown.",
    section: adminFeesModule.section,
    basePath: "/admin/fees",
    navKey: adminFeesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: FeeAssignmentFormPage,
  },
  {
    key: "admin-fees-assignments-edit",
    path: "admin/fees/assignments/:assignmentId/edit",
    title: "Edit Fee Assignment",
    description:
      "Update a student fee assignment while preserving ledger continuity.",
    section: adminFeesModule.section,
    basePath: "/admin/fees",
    navKey: adminFeesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: FeeAssignmentFormPage,
  },
  {
    key: "admin-fees-collect",
    path: "admin/fees/collect",
    title: "Fee Collections",
    description:
      "Record student payments, maintain receipt history, and keep pending dues visible.",
    section: adminFeesModule.section,
    basePath: "/admin/fees",
    navKey: adminFeesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: FeeCollectionPage,
  },
  {
    key: "admin-fees-pending",
    path: "admin/fees/pending",
    title: "Pending Fee Report",
    description:
      "Track all student assignments that still carry an outstanding balance.",
    section: adminFeesModule.section,
    basePath: "/admin/fees",
    navKey: adminFeesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: PendingFeeReportPage,
  },
  {
    key: "admin-fees-ledger",
    path: "admin/fees/ledger/:studentId",
    title: "Student Fee Ledger",
    description:
      "Review the complete student fee ledger, receipt history, and outstanding balance.",
    section: adminFeesModule.section,
    basePath: "/admin/fees",
    navKey: adminFeesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: StudentFeeLedgerPage,
  },
  {
    key: "admin-expenses-categories",
    path: "admin/expenses/categories",
    title: "Expense Categories",
    description:
      "Review and maintain finance heads used by vouchers, summaries, and cashbook grouping.",
    section: adminExpensesModule.section,
    basePath: "/admin/expenses",
    navKey: adminExpensesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExpenseCategoryListPage,
  },
  {
    key: "admin-expenses-categories-create",
    path: "admin/expenses/categories/new",
    title: "Create Expense Category",
    description:
      "Add a new expense category so finance entries stay structured and report-ready.",
    section: adminExpensesModule.section,
    basePath: "/admin/expenses",
    navKey: adminExpensesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExpenseCategoryFormPage,
  },
  {
    key: "admin-expenses-categories-edit",
    path: "admin/expenses/categories/:categoryId/edit",
    title: "Edit Expense Category",
    description:
      "Update an existing finance head while keeping voucher grouping consistent.",
    section: adminExpensesModule.section,
    basePath: "/admin/expenses",
    navKey: adminExpensesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExpenseCategoryFormPage,
  },
  {
    key: "admin-expenses-parties",
    path: "admin/expenses/parties",
    title: "Party Master",
    description:
      "Maintain vendors, contractors, and finance counterparties linked to expense vouchers.",
    section: adminExpensesModule.section,
    basePath: "/admin/expenses",
    navKey: adminExpensesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExpensePartyListPage,
  },
  {
    key: "admin-expenses-parties-create",
    path: "admin/expenses/parties/new",
    title: "Create Expense Party",
    description:
      "Create a finance counterparty with contact and bank metadata for voucher-ready operations.",
    section: adminExpensesModule.section,
    basePath: "/admin/expenses",
    navKey: adminExpensesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExpensePartyFormPage,
  },
  {
    key: "admin-expenses-parties-edit",
    path: "admin/expenses/parties/:partyId/edit",
    title: "Edit Expense Party",
    description:
      "Update finance party details while preserving voucher and cashbook history.",
    section: adminExpensesModule.section,
    basePath: "/admin/expenses",
    navKey: adminExpensesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExpensePartyFormPage,
  },
  {
    key: "admin-expenses-entries",
    path: "admin/expenses/entries",
    title: "Expense Vouchers",
    description:
      "Review, post, and manage expense entries with category, party, and payment metadata.",
    section: adminExpensesModule.section,
    basePath: "/admin/expenses",
    navKey: adminExpensesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExpenseEntryListPage,
  },
  {
    key: "admin-expenses-entries-create",
    path: "admin/expenses/entries/new",
    title: "Create Expense Voucher",
    description:
      "Create a payment-voucher-ready expense record with posting and cashbook continuity in mind.",
    section: adminExpensesModule.section,
    basePath: "/admin/expenses",
    navKey: adminExpensesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExpenseEntryFormPage,
  },
  {
    key: "admin-expenses-entries-detail",
    path: "admin/expenses/entries/:expenseId",
    title: "Expense Voucher Detail",
    description:
      "Inspect voucher metadata, approval state, and finance totals for the selected expense entry.",
    section: adminExpensesModule.section,
    basePath: "/admin/expenses",
    navKey: adminExpensesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExpenseEntryDetailPage,
  },
  {
    key: "admin-expenses-entries-edit",
    path: "admin/expenses/entries/:expenseId/edit",
    title: "Edit Expense Voucher",
    description:
      "Update the selected expense voucher while preserving payment and cashbook readiness.",
    section: adminExpensesModule.section,
    basePath: "/admin/expenses",
    navKey: adminExpensesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ExpenseEntryFormPage,
  },
  {
    key: "admin-expenses-cashbook",
    path: "admin/expenses/cashbook",
    title: "Cashbook Transactions",
    description:
      "Review posted and voided expense-linked cashbook transactions from one finance ledger screen.",
    section: adminExpensesModule.section,
    basePath: "/admin/expenses",
    navKey: adminExpensesModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: CashbookListPage,
  },
  {
    key: "admin-transport-locations",
    path: "admin/transport/locations",
    title: "Location Master",
    description:
      "Maintain pickup points, distance coverage, and location metadata used by transport routes.",
    section: adminTransportModule.section,
    basePath: "/admin/transport",
    navKey: adminTransportModule.key,
    entityKey: "locations",
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: TransportCatalogPage,
  },
  {
    key: "admin-transport-vehicles",
    path: "admin/transport/vehicles",
    title: "Vehicle Management",
    description:
      "Review fleet availability, capacity, and transport vehicle document metadata.",
    section: adminTransportModule.section,
    basePath: "/admin/transport",
    navKey: adminTransportModule.key,
    entityKey: "vehicles",
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: TransportCatalogPage,
  },
  {
    key: "admin-transport-drivers",
    path: "admin/transport/drivers",
    title: "Driver Management",
    description:
      "Maintain driver contact details, license validity, and operational readiness.",
    section: adminTransportModule.section,
    basePath: "/admin/transport",
    navKey: adminTransportModule.key,
    entityKey: "drivers",
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: TransportCatalogPage,
  },
  {
    key: "admin-transport-routes",
    path: "admin/transport/routes",
    title: "Transport Routes",
    description:
      "Review route coverage, assigned fleet, transport fees, and current route availability.",
    section: adminTransportModule.section,
    basePath: "/admin/transport",
    navKey: adminTransportModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: TransportRouteListPage,
  },
  {
    key: "admin-transport-routes-create",
    path: "admin/transport/routes/new",
    title: "Create Transport Route",
    description:
      "Configure a new transport route with stops, assigned fleet, and fee defaults.",
    section: adminTransportModule.section,
    basePath: "/admin/transport",
    navKey: adminTransportModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: TransportRouteFormPage,
  },
  {
    key: "admin-transport-routes-detail",
    path: "admin/transport/routes/:routeId",
    title: "Transport Route Detail",
    description:
      "Inspect route coverage, stop sequence, and route-wise student assignments in one view.",
    section: adminTransportModule.section,
    basePath: "/admin/transport",
    navKey: adminTransportModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: TransportRouteDetailPage,
  },
  {
    key: "admin-transport-routes-edit",
    path: "admin/transport/routes/:routeId/edit",
    title: "Edit Transport Route",
    description:
      "Update transport route coverage, fleet assignment, and stop-level details.",
    section: adminTransportModule.section,
    basePath: "/admin/transport",
    navKey: adminTransportModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: TransportRouteFormPage,
  },
  {
    key: "admin-transport-assignments",
    path: "admin/transport/assignments",
    title: "Transport Assignments",
    description:
      "Link students to routes, pickup points, and transport-fee metadata from one workspace.",
    section: adminTransportModule.section,
    basePath: "/admin/transport",
    navKey: adminTransportModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: TransportAssignmentPage,
  },
  {
    key: "admin-timetable-periods",
    path: "admin/timetable/periods",
    title: "Period Master",
    description:
      "Review and maintain reusable school periods that support timetable construction.",
    section: adminTimetableModule.section,
    basePath: "/admin/timetable",
    navKey: adminTimetableModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: PeriodMasterListPage,
  },
  {
    key: "admin-timetable-periods-create",
    path: "admin/timetable/periods/new",
    title: "Add Period Master",
    description:
      "Create a reusable period definition for timetable assignment and weekly schedule consistency.",
    section: adminTimetableModule.section,
    basePath: "/admin/timetable",
    navKey: adminTimetableModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: PeriodMasterFormPage,
  },
  {
    key: "admin-timetable-periods-detail",
    path: "admin/timetable/periods/:periodId",
    title: "Period Master Detail",
    description:
      "Inspect the selected period master record, status, and timing metadata.",
    section: adminTimetableModule.section,
    basePath: "/admin/timetable",
    navKey: adminTimetableModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: PeriodMasterDetailPage,
  },
  {
    key: "admin-timetable-periods-edit",
    path: "admin/timetable/periods/:periodId/edit",
    title: "Edit Period Master",
    description:
      "Update a reusable period definition while preserving timetable planning consistency.",
    section: adminTimetableModule.section,
    basePath: "/admin/timetable",
    navKey: adminTimetableModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: PeriodMasterFormPage,
  },
  {
    key: "admin-timetable-class",
    path: "admin/timetable/class",
    title: "Class Timetables",
    description:
      "Review and manage weekly class timetables across academic year, class, and section combinations.",
    section: adminTimetableModule.section,
    basePath: "/admin/timetable",
    navKey: adminTimetableModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ClassTimetableListPage,
  },
  {
    key: "admin-timetable-class-create",
    path: "admin/timetable/class/new",
    title: "Create Class Timetable",
    description:
      "Publish a new weekly class timetable with period, subject, and teacher assignment details.",
    section: adminTimetableModule.section,
    basePath: "/admin/timetable",
    navKey: adminTimetableModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ClassTimetableFormPage,
  },
  {
    key: "admin-timetable-class-detail",
    path: "admin/timetable/class/:timetableId",
    title: "Class Timetable Detail",
    description:
      "Inspect the weekly timetable grid, schedule summary, and audit information for the selected class.",
    section: adminTimetableModule.section,
    basePath: "/admin/timetable",
    navKey: adminTimetableModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ClassTimetableDetailPage,
  },
  {
    key: "admin-timetable-class-edit",
    path: "admin/timetable/class/:timetableId/edit",
    title: "Edit Class Timetable",
    description:
      "Update the weekly class timetable while preserving teacher allocation and timing rules.",
    section: adminTimetableModule.section,
    basePath: "/admin/timetable",
    navKey: adminTimetableModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ClassTimetableFormPage,
  },
  {
    key: "admin-timetable-teachers",
    path: "admin/timetable/teachers",
    title: "Teacher Timetable View",
    description:
      "Review teacher-wise weekly schedules with class, section, and day-level filters.",
    section: adminTimetableModule.section,
    basePath: "/admin/timetable",
    navKey: adminTimetableModule.key,
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: TeacherTimetablePage,
  },
  ...buildAcademicCrudRoutes({
    scope: "staff",
    module: staffAcademicsModule,
    role: ROLES.STAFF,
  }),
  {
    key: "staff-attendance-mark",
    path: "staff/attendance/mark",
    title: "Mark Attendance",
    description:
      "Capture class and staff attendance in the staff workspace with editable daily registers.",
    section: staffAttendanceModule.section,
    basePath: "/staff/attendance",
    navKey: staffAttendanceModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [],
    Component: AttendanceMarkPage,
  },
  {
    key: "staff-attendance-reports",
    path: "staff/attendance/reports",
    title: "Attendance Reports",
    description:
      "Review student and staff attendance outcomes with date, class, and exception filters.",
    section: staffAttendanceModule.section,
    basePath: "/staff/attendance",
    navKey: staffAttendanceModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [],
    Component: AttendanceReportsPage,
  },
  {
    key: "staff-attendance-student-history",
    path: "staff/attendance/students/:studentId",
    title: "Student Attendance History",
    description:
      "Inspect student attendance history within the staff attendance workspace.",
    section: staffAttendanceModule.section,
    basePath: "/staff/attendance",
    navKey: staffAttendanceModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [],
    Component: StudentAttendanceHistoryPage,
  },
  {
    key: "staff-communication-create",
    path: "staff/communication/new",
    title: "Create Announcement",
    description:
      "Create a targeted announcement when your communication permissions allow message publishing.",
    section: staffCommunicationModule.section,
    basePath: "/staff/communication",
    navKey: staffCommunicationModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.COMMUNICATION_CREATE],
    Component: AnnouncementFormPage,
  },
  {
    key: "staff-communication-detail",
    path: "staff/communication/:announcementId",
    title: "Announcement Detail",
    description:
      "Review a published or authored announcement with its targeting and delivery summary.",
    section: staffCommunicationModule.section,
    basePath: "/staff/communication",
    navKey: staffCommunicationModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [],
    Component: AnnouncementDetailPage,
  },
  {
    key: "staff-communication-edit",
    path: "staff/communication/:announcementId/edit",
    title: "Edit Announcement",
    description:
      "Update an authored announcement when your communication permissions allow editing.",
    section: staffCommunicationModule.section,
    basePath: "/staff/communication",
    navKey: staffCommunicationModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.COMMUNICATION_CREATE],
    Component: AnnouncementFormPage,
  },
  {
    key: "staff-marks-entry",
    path: "staff/marks/entry",
    title: "Marks Entry",
    description:
      "Load assigned exam schedules and update subject marks within your permitted scope.",
    section: staffMarksModule.section,
    basePath: "/staff/marks",
    navKey: staffMarksModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.EXAMS_MARKS_ENTRY],
    Component: MarksEntryPage,
  },
  {
    key: "staff-marks-results",
    path: "staff/marks/results",
    title: "Class Results",
    description:
      "Review result sheets, rankings, and publication status for exam schedules within the marks workspace.",
    section: staffMarksModule.section,
    basePath: "/staff/marks",
    navKey: staffMarksModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.EXAMS_READ],
    Component: ClassResultsPage,
  },
  {
    key: "staff-marks-results-detail",
    path: "staff/marks/results/:resultId",
    title: "Exam Result Detail",
    description:
      "Inspect subject-level student performance details from the staff marks workspace.",
    section: staffMarksModule.section,
    basePath: "/staff/marks/results",
    navKey: staffMarksModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.EXAMS_READ],
    Component: ExamResultDetailPage,
  },
  {
    key: "staff-master-setup-records",
    path: "staff/master-setup/:masterKey",
    title: "Master Records",
    description:
      "Review shared master data that supports academic, staff, and finance operations.",
    section: staffMasterSetupModule.section,
    basePath: "/staff/master-setup",
    navKey: staffMasterSetupModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [],
    Component: MasterRecordListPage,
  },
  {
    key: "staff-master-setup-detail",
    path: "staff/master-setup/:masterKey/:recordId",
    title: "Master Record Detail",
    description:
      "Inspect the selected shared setup record in read-only mode within the staff workspace.",
    section: staffMasterSetupModule.section,
    basePath: "/staff/master-setup",
    navKey: staffMasterSetupModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [],
    Component: MasterRecordDetailPage,
  },
  {
    key: "staff-students-create",
    path: "staff/students/new",
    title: "Student Admission",
    description:
      "Create a student record when your access policy allows admissions within the staff workspace.",
    section: staffStudentsModule.section,
    basePath: "/staff/students",
    navKey: staffStudentsModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.STUDENTS_CREATE],
    Component: StudentFormPage,
  },
  {
    key: "staff-students-detail",
    path: "staff/students/:studentId",
    title: "Student Profile",
    description:
      "Inspect student, guardian, academic, and emergency records within your allowed visibility scope.",
    section: staffStudentsModule.section,
    basePath: "/staff/students",
    navKey: staffStudentsModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [],
    Component: StudentDetailPage,
  },
  {
    key: "staff-students-edit",
    path: "staff/students/:studentId/edit",
    title: "Edit Student",
    description:
      "Update student records when your role includes explicit student-management permissions.",
    section: staffStudentsModule.section,
    basePath: "/staff/students",
    navKey: staffStudentsModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.STUDENTS_UPDATE],
    Component: StudentFormPage,
  },
  {
    key: "staff-fees-structures",
    path: "staff/fees/structures",
    title: "Fee Structures",
    description:
      "Review reusable fee templates when finance visibility is permitted.",
    section: staffFeesModule.section,
    basePath: "/staff/fees",
    navKey: staffFeesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.FEES_READ],
    Component: FeeStructureListPage,
  },
  {
    key: "staff-fees-structures-create",
    path: "staff/fees/structures/new",
    title: "Create Fee Structure",
    description:
      "Create a reusable fee structure when your finance permissions allow setup changes.",
    section: staffFeesModule.section,
    basePath: "/staff/fees",
    navKey: staffFeesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.FEES_STRUCTURE_MANAGE],
    Component: FeeStructureFormPage,
  },
  {
    key: "staff-fees-structures-edit",
    path: "staff/fees/structures/:structureId/edit",
    title: "Edit Fee Structure",
    description:
      "Update finance templates when your role includes structure management access.",
    section: staffFeesModule.section,
    basePath: "/staff/fees",
    navKey: staffFeesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.FEES_STRUCTURE_MANAGE],
    Component: FeeStructureFormPage,
  },
  {
    key: "staff-fees-assignments",
    path: "staff/fees/assignments",
    title: "Fee Assignments",
    description:
      "Review student fee assignments, balances, and ledger status in the staff finance workspace.",
    section: staffFeesModule.section,
    basePath: "/staff/fees",
    navKey: staffFeesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.FEES_READ],
    Component: FeeAssignmentListPage,
  },
  {
    key: "staff-fees-assignments-create",
    path: "staff/fees/assignments/new",
    title: "Assign Student Fee",
    description:
      "Create a student fee assignment when your finance role allows assignment operations.",
    section: staffFeesModule.section,
    basePath: "/staff/fees",
    navKey: staffFeesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.FEES_ASSIGN],
    Component: FeeAssignmentFormPage,
  },
  {
    key: "staff-fees-assignments-edit",
    path: "staff/fees/assignments/:assignmentId/edit",
    title: "Edit Fee Assignment",
    description:
      "Update a student assignment when your finance role includes assignment control.",
    section: staffFeesModule.section,
    basePath: "/staff/fees",
    navKey: staffFeesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.FEES_ASSIGN],
    Component: FeeAssignmentFormPage,
  },
  {
    key: "staff-fees-collect",
    path: "staff/fees/collect",
    title: "Fee Collections",
    description:
      "Record payments and maintain receipt history when your role includes collections access.",
    section: staffFeesModule.section,
    basePath: "/staff/fees",
    navKey: staffFeesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.FEES_READ],
    Component: FeeCollectionPage,
  },
  {
    key: "staff-fees-pending",
    path: "staff/fees/pending",
    title: "Pending Fee Report",
    description:
      "Track student balances and outstanding assignments within the staff finance workspace.",
    section: staffFeesModule.section,
    basePath: "/staff/fees",
    navKey: staffFeesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.FEES_READ],
    Component: PendingFeeReportPage,
  },
  {
    key: "staff-fees-ledger",
    path: "staff/fees/ledger/:studentId",
    title: "Student Fee Ledger",
    description:
      "Review a student's assignment history, receipts, and outstanding dues within the finance workspace.",
    section: staffFeesModule.section,
    basePath: "/staff/fees",
    navKey: staffFeesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.FEES_READ],
    Component: StudentFeeLedgerPage,
  },
  {
    key: "staff-expenses-categories",
    path: "staff/expenses/categories",
    title: "Expense Categories",
    description:
      "Review finance heads that are used by the staff expense workspace.",
    section: staffExpensesModule.section,
    basePath: "/staff/expenses",
    navKey: staffExpensesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.EXPENSES_READ],
    Component: ExpenseCategoryListPage,
  },
  {
    key: "staff-expenses-categories-create",
    path: "staff/expenses/categories/new",
    title: "Create Expense Category",
    description:
      "Create a new expense category when your finance role allows expense setup changes.",
    section: staffExpensesModule.section,
    basePath: "/staff/expenses",
    navKey: staffExpensesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.EXPENSES_MANAGE],
    Component: ExpenseCategoryFormPage,
  },
  {
    key: "staff-expenses-categories-edit",
    path: "staff/expenses/categories/:categoryId/edit",
    title: "Edit Expense Category",
    description:
      "Update finance heads when your role includes expense-management permissions.",
    section: staffExpensesModule.section,
    basePath: "/staff/expenses",
    navKey: staffExpensesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.EXPENSES_MANAGE],
    Component: ExpenseCategoryFormPage,
  },
  {
    key: "staff-expenses-parties",
    path: "staff/expenses/parties",
    title: "Party Master",
    description:
      "Review finance counterparties and vendor records from the staff expense workspace.",
    section: staffExpensesModule.section,
    basePath: "/staff/expenses",
    navKey: staffExpensesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.EXPENSES_READ],
    Component: ExpensePartyListPage,
  },
  {
    key: "staff-expenses-parties-create",
    path: "staff/expenses/parties/new",
    title: "Create Expense Party",
    description:
      "Create a finance party when your role includes expense-management permissions.",
    section: staffExpensesModule.section,
    basePath: "/staff/expenses",
    navKey: staffExpensesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.EXPENSES_MANAGE],
    Component: ExpensePartyFormPage,
  },
  {
    key: "staff-expenses-parties-edit",
    path: "staff/expenses/parties/:partyId/edit",
    title: "Edit Expense Party",
    description:
      "Update finance party details when your expense role allows changes.",
    section: staffExpensesModule.section,
    basePath: "/staff/expenses",
    navKey: staffExpensesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.EXPENSES_MANAGE],
    Component: ExpensePartyFormPage,
  },
  {
    key: "staff-expenses-entries",
    path: "staff/expenses/entries",
    title: "Expense Vouchers",
    description:
      "Review and monitor expense vouchers where staff finance visibility is allowed.",
    section: staffExpensesModule.section,
    basePath: "/staff/expenses",
    navKey: staffExpensesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.EXPENSES_READ],
    Component: ExpenseEntryListPage,
  },
  {
    key: "staff-expenses-entries-create",
    path: "staff/expenses/entries/new",
    title: "Create Expense Voucher",
    description:
      "Create a new expense voucher when your finance role includes expense-management access.",
    section: staffExpensesModule.section,
    basePath: "/staff/expenses",
    navKey: staffExpensesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.EXPENSES_MANAGE],
    Component: ExpenseEntryFormPage,
  },
  {
    key: "staff-expenses-entries-detail",
    path: "staff/expenses/entries/:expenseId",
    title: "Expense Voucher Detail",
    description:
      "Inspect the selected expense voucher, finance mapping, and posting metadata.",
    section: staffExpensesModule.section,
    basePath: "/staff/expenses",
    navKey: staffExpensesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.EXPENSES_READ],
    Component: ExpenseEntryDetailPage,
  },
  {
    key: "staff-expenses-entries-edit",
    path: "staff/expenses/entries/:expenseId/edit",
    title: "Edit Expense Voucher",
    description:
      "Update the selected expense voucher when your finance role includes expense-management access.",
    section: staffExpensesModule.section,
    basePath: "/staff/expenses",
    navKey: staffExpensesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.EXPENSES_MANAGE],
    Component: ExpenseEntryFormPage,
  },
  {
    key: "staff-expenses-cashbook",
    path: "staff/expenses/cashbook",
    title: "Cashbook Transactions",
    description:
      "Review posted and voided cashbook movements from the staff expense workspace.",
    section: staffExpensesModule.section,
    basePath: "/staff/expenses",
    navKey: staffExpensesModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.EXPENSES_READ],
    Component: CashbookListPage,
  },
  {
    key: "staff-transport-routes",
    path: "staff/transport/routes",
    title: "Transport Routes",
    description:
      "Review transport routes, operational fleet coverage, and assigned route availability.",
    section: staffTransportModule.section,
    basePath: "/staff/transport",
    navKey: staffTransportModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.TRANSPORT_READ],
    Component: TransportRouteListPage,
  },
  {
    key: "staff-transport-routes-detail",
    path: "staff/transport/routes/:routeId",
    title: "Transport Route Detail",
    description:
      "Inspect route-wise student assignments and fleet details within the staff transport workspace.",
    section: staffTransportModule.section,
    basePath: "/staff/transport",
    navKey: staffTransportModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.TRANSPORT_READ],
    Component: TransportRouteDetailPage,
  },
  {
    key: "staff-transport-assignments",
    path: "staff/transport/assignments",
    title: "Transport Assignments",
    description:
      "Review student transport assignments, pickup points, and route-level coverage in read-aware mode.",
    section: staffTransportModule.section,
    basePath: "/staff/transport",
    navKey: staffTransportModule.key,
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [PERMISSIONS.TRANSPORT_READ],
    Component: TransportAssignmentPage,
  },
  {
    key: "student-results-detail",
    path: "student/results/:resultId",
    title: "My Result Detail",
    description:
      "Review the selected published result with subject-wise marks and result summary.",
    section: studentResultsModule.section,
    basePath: "/student/results",
    navKey: studentResultsModule.key,
    allowedRoles: [ROLES.STUDENT],
    requiredPermissions: [],
    Component: ExamResultDetailPage,
  },
  {
    key: "admin-reports",
    path: "admin/reports",
    title: "Reports Dashboard",
    description: "Access comprehensive reports across all school operations.",
    section: "Operations",
    basePath: "/admin/reports",
    navKey: "admin-reports",
    allowedRoles: [ROLES.ADMIN, ROLES.STAFF],
    requiredPermissions: [],
    Component: ReportsPage,
  },
  {
    key: "admin-reports-students",
    path: "admin/reports/students",
    title: "Student Summary Report",
    description: "View and analyze student records across the institution.",
    section: "Operations",
    basePath: "/admin/reports",
    navKey: "admin-reports",
    allowedRoles: [ROLES.ADMIN, ROLES.STAFF],
    requiredPermissions: [],
    Component: StudentSummaryPage,
  },
  {
    key: "admin-reports-staff",
    path: "admin/reports/staff",
    title: "Staff Summary Report",
    description: "View and analyze staff records and information.",
    section: "Operations",
    basePath: "/admin/reports",
    navKey: "admin-reports",
    allowedRoles: [ROLES.ADMIN, ROLES.STAFF],
    requiredPermissions: [],
    Component: StaffSummaryPage,
  },
  {
    key: "admin-reports-attendance",
    path: "admin/reports/attendance",
    title: "Attendance Summary Report",
    description: "Track attendance patterns and statistics.",
    section: "Operations",
    basePath: "/admin/reports",
    navKey: "admin-reports",
    allowedRoles: [ROLES.ADMIN, ROLES.STAFF],
    requiredPermissions: [],
    Component: AttendanceSummaryPage,
  },
  {
    key: "admin-reports-fees",
    path: "admin/reports/fees",
    title: "Fee Summary Report",
    description: "Analyze fee collections and payment status.",
    section: "Operations",
    basePath: "/admin/reports",
    navKey: "admin-reports",
    allowedRoles: [ROLES.ADMIN, ROLES.STAFF],
    requiredPermissions: [],
    Component: FeeSummaryPage,
  },
  {
    key: "admin-reports-exams",
    path: "admin/reports/exams",
    title: "Exam Summary Report",
    description: "Analyze exam results and student performance.",
    section: "Operations",
    basePath: "/admin/reports",
    navKey: "admin-reports",
    allowedRoles: [ROLES.ADMIN, ROLES.STAFF],
    requiredPermissions: [],
    Component: ExamSummaryPage,
  },
  {
    key: "admin-reports-transport",
    path: "admin/reports/transport",
    title: "Transport Summary Report",
    description: "Track student transport assignments and routes.",
    section: "Operations",
    basePath: "/admin/reports",
    navKey: "admin-reports",
    allowedRoles: [ROLES.ADMIN, ROLES.STAFF],
    requiredPermissions: [],
    Component: TransportSummaryPage,
  },
  {
    key: "admin-settings",
    path: "admin/settings",
    title: "Settings & Profile",
    description: "Manage application settings, profile, and account preferences.",
    section: "Administration",
    basePath: "/admin/settings",
    navKey: "admin-settings",
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: SettingsPage,
  },
  {
    key: "admin-settings-app",
    path: "admin/settings/app",
    title: "App Settings",
    description: "Configure application-wide settings and preferences.",
    section: "Administration",
    basePath: "/admin/settings",
    navKey: "admin-settings",
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: AppSettingsPage,
  },
  {
    key: "admin-settings-profile",
    path: "admin/settings/profile",
    title: "My Profile",
    description: "Update your personal information and preferences.",
    section: "Administration",
    basePath: "/admin/settings",
    navKey: "admin-settings",
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ProfilePage,
  },
  {
    key: "admin-settings-password",
    path: "admin/settings/password",
    title: "Change Password",
    description: "Update your account password for security.",
    section: "Administration",
    basePath: "/admin/settings",
    navKey: "admin-settings",
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: ChangePasswordPage,
  },
  {
    key: "admin-settings-audit",
    path: "admin/settings/audit",
    title: "Audit Logs",
    description: "View system activity and user actions.",
    section: "Administration",
    basePath: "/admin/settings",
    navKey: "admin-settings",
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: AuditLogsPage,
  },
  {
    key: "admin-settings-academic-year",
    path: "admin/settings/academic-year",
    title: "Academic Year Settings",
    description: "Manage current academic year settings.",
    section: "Administration",
    basePath: "/admin/settings",
    navKey: "admin-settings",
    allowedRoles: [ROLES.ADMIN],
    requiredPermissions: [],
    Component: AcademicYearSettingsPage,
  },
  {
    key: "staff-settings-profile",
    path: "staff/settings/profile",
    title: "My Profile",
    description: "Update your personal information and preferences.",
    section: "Account",
    basePath: "/staff/settings",
    navKey: "staff-profile",
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [],
    Component: ProfilePage,
  },
  {
    key: "staff-settings-password",
    path: "staff/settings/password",
    title: "Change Password",
    description: "Update your account password for security.",
    section: "Account",
    basePath: "/staff/settings",
    navKey: "staff-profile",
    allowedRoles: [ROLES.STAFF],
    requiredPermissions: [],
    Component: ChangePasswordPage,
  },
  {
    key: "student-settings-profile",
    path: "student/settings/profile",
    title: "My Profile",
    description: "Update your personal information and preferences.",
    section: "Account",
    basePath: "/student/settings",
    navKey: "student-profile",
    allowedRoles: [ROLES.STUDENT],
    requiredPermissions: [],
    Component: ProfilePage,
  },
  {
    key: "student-settings-password",
    path: "student/settings/password",
    title: "Change Password",
    description: "Update your account password for security.",
    section: "Account",
    basePath: "/student/settings",
    navKey: "student-profile",
    allowedRoles: [ROLES.STUDENT],
    requiredPermissions: [],
    Component: ChangePasswordPage,
  },
];
