import AccountCircleRoundedIcon from "@mui/icons-material/AccountCircleRounded";
import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import AssignmentTurnedInRoundedIcon from "@mui/icons-material/AssignmentTurnedInRounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import CampaignRoundedIcon from "@mui/icons-material/CampaignRounded";
import DashboardCustomizeRoundedIcon from "@mui/icons-material/DashboardCustomizeRounded";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import DirectionsBusRoundedIcon from "@mui/icons-material/DirectionsBusRounded";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";
import FactCheckRoundedIcon from "@mui/icons-material/FactCheckRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import NotificationsActiveRoundedIcon from "@mui/icons-material/NotificationsActiveRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import RequestQuoteRoundedIcon from "@mui/icons-material/RequestQuoteRounded";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import SummarizeRoundedIcon from "@mui/icons-material/SummarizeRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";

import { PERMISSIONS } from "../permissions";
import { ROLES } from "../roles";

export const navigationCategories = [
  {
    key: "dashboard",
    title: "Dashboard",
    items: ["admin-overview"],
  },
  {
    key: "user-management",
    title: "User Management",
    items: ["admin-users", "admin-staff", "admin-students"],
  },
  {
    key: "academic-management",
    title: "Academic Management",
    items: ["admin-academics", "admin-timetable", "admin-attendance", "admin-exams"],
  },
  {
    key: "school-configuration",
    title: "School Configuration",
    items: ["admin-school-profile", "admin-master-setup"],
  },
  {
    key: "finance",
    title: "Finance",
    items: ["admin-fees", "admin-expenses"],
  },
  {
    key: "operations",
    title: "Operations",
    items: ["admin-transport", "admin-communication"],
  },
  {
    key: "analytics",
    title: "Analytics",
    items: ["admin-reports"],
  },
  {
    key: "system",
    title: "System",
    items: ["admin-settings"],
  },
];

export const appModules = [
  {
    key: "admin-overview",
    path: "admin/overview",
    navLabel: "Overview",
    title: "Admin Overview",
    description:
      "Executive dashboard for school-wide operations, controls, and alerts.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: DashboardRoundedIcon,
    kind: "overview",
  },
  {
    key: "admin-users",
    path: "admin/users",
    navLabel: "Users & Access",
    title: "Users & Access",
    description:
      "Provision staff and student accounts, align permissions, and manage role-based visibility.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: GroupRoundedIcon,
    kind: "module",
  },
  {
    key: "admin-staff",
    path: "admin/staff",
    navLabel: "Staff",
    title: "Staff Management",
    description:
      "Manage staff onboarding, employment assignment, qualifications, bank metadata, and active employment status.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: BadgeRoundedIcon,
    kind: "module",
  },
  {
    key: "admin-students",
    path: "admin/students",
    navLabel: "Students",
    title: "Student Management",
    description:
      "Manage admissions, profiles, guardians, academic mapping, and lifecycle actions across the school.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: SchoolRoundedIcon,
    kind: "module",
  },
  {
    key: "admin-attendance",
    path: "admin/attendance",
    navLabel: "Attendance",
    title: "Attendance Management",
    description:
      "Monitor school-wide attendance coverage, mark registers, review exceptions, and inspect history across students and staff.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: FactCheckRoundedIcon,
    kind: "module",
  },
  {
    key: "admin-timetable",
    path: "admin/timetable",
    navLabel: "Timetable",
    title: "Timetable Management",
    description:
      "Manage period masters, publish class timetables, and review teacher-wise weekly schedules.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: ScheduleRoundedIcon,
    kind: "module",
  },
  {
    key: "admin-school-profile",
    path: "admin/school-profile",
    navLabel: "School Profile",
    title: "School Profile",
    description:
      "Manage the school identity, contact details, affiliation records, academic year, and administrative profile.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: AccountBalanceRoundedIcon,
    kind: "module",
    aliasPaths: ["/admin/school-profile/new", "/admin/school-profile/edit"],
  },
  {
    key: "admin-master-setup",
    path: "admin/master-setup",
    navLabel: "Master Setup",
    title: "Master Setup",
    description:
      "Maintain classes, sections, subjects, academic years, finance masters, and organization reference data.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: TuneRoundedIcon,
    kind: "module",
  },
  {
    key: "admin-academics",
    path: "admin/academics",
    navLabel: "Academics",
    title: "Academics",
    description:
      "Manage subject assignments, class teachers, expertise mapping, events, holidays, and academic calendar planning.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: MenuBookRoundedIcon,
    kind: "module",
  },
  {
    key: "admin-exams",
    path: "admin/exams",
    navLabel: "Exams & Results",
    title: "Exams & Results",
    description:
      "Plan exam schedules, manage marks entry, and review class-wise results from one assessment workspace.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: AssignmentTurnedInRoundedIcon,
    kind: "module",
    dashboardPriority: 3,
  },
  {
    key: "admin-fees",
    path: "admin/fees",
    navLabel: "Finance",
    title: "Fees & Billing",
    description:
      "Configure fee heads, billing cycles, concessions, receipts, and finance approval workflows.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: PaymentsRoundedIcon,
    kind: "module",
    dashboardPriority: 2,
  },
  {
    key: "admin-expenses",
    path: "admin/expenses",
    navLabel: "Expenses",
    title: "Expense & Cashbook",
    description:
      "Manage expense categories, finance parties, payment vouchers, and cashbook transactions from one control surface.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: RequestQuoteRoundedIcon,
    kind: "module",
    dashboardPriority: 4,
  },
  {
    key: "admin-transport",
    path: "admin/transport",
    navLabel: "Transport",
    title: "Transport Management",
    description:
      "Manage locations, routes, vehicles, drivers, and student transport assignments from one operational workspace.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: DirectionsBusRoundedIcon,
    kind: "module",
    dashboardPriority: 4,
  },
  {
    key: "admin-communication",
    path: "admin/communication",
    navLabel: "Communication",
    title: "Communication Center",
    description:
      "Manage announcements, monitor role-based notifications, and keep dashboard alerts aligned across the school.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: CampaignRoundedIcon,
    kind: "module",
    dashboardPriority: 5,
    aliasPaths: ["/admin/communication/new"],
  },
  {
    key: "admin-reports",
    path: "admin/reports",
    navLabel: "Reports",
    title: "Reports & Analytics",
    description:
      "Track school performance, attendance, finance metrics, and operational insights.",
    section: "Administration",
    roles: [ROLES.ADMIN, ROLES.STAFF],
    icon: InsightsRoundedIcon,
    kind: "module",
    dashboardPriority: 4,
  },
  {
    key: "admin-settings",
    path: "admin/settings",
    navLabel: "Settings",
    title: "School Settings",
    description:
      "Control organization settings, branding, academic cycles, and secure configuration policies.",
    section: "Administration",
    roles: [ROLES.ADMIN],
    icon: SettingsRoundedIcon,
    kind: "module",
    dashboardPriority: 5,
  },
  {
    key: "staff-overview",
    path: "staff/overview",
    navLabel: "Overview",
    title: "Staff Overview",
    description:
      "Operational cockpit for staff schedules, tasks, and classroom workflows.",
    section: "Operations",
    roles: [ROLES.STAFF],
    icon: DashboardCustomizeRoundedIcon,
    kind: "overview",
  },
  {
    key: "staff-profile",
    path: "staff/profile",
    navLabel: "My Profile",
    title: "My Staff Profile",
    description:
      "View your employment assignment, contact details, qualification history, and staff record metadata.",
    section: "Operations",
    roles: [ROLES.STAFF],
    icon: AccountCircleRoundedIcon,
    kind: "module",
  },
  {
    key: "staff-school-profile",
    path: "staff/school-profile",
    navLabel: "School Profile",
    title: "School Profile",
    description:
      "View the school identity, contact details, registration references, and academic year information.",
    section: "Operations",
    roles: [ROLES.STAFF],
    icon: AccountBalanceRoundedIcon,
    kind: "module",
  },
  {
    key: "staff-master-setup",
    path: "staff/master-setup",
    navLabel: "Master Setup",
    title: "Master Setup",
    description:
      "Review school-wide master data such as classes, sections, subjects, departments, and other shared setup records.",
    section: "Operations",
    roles: [ROLES.STAFF],
    icon: TuneRoundedIcon,
    kind: "module",
  },
  {
    key: "staff-attendance",
    path: "staff/attendance",
    navLabel: "Attendance",
    title: "Attendance Management",
    description:
      "Capture class attendance, track exceptions, and drive escalation workflows.",
    section: "Operations",
    roles: [ROLES.STAFF],
    icon: FactCheckRoundedIcon,
    kind: "module",
  },
  {
    key: "staff-timetable",
    path: "staff/timetable",
    navLabel: "Timetable",
    title: "My Timetable",
    description:
      "View your assigned weekly teaching schedule across classes, sections, and time slots.",
    section: "Operations",
    roles: [ROLES.STAFF],
    icon: ScheduleRoundedIcon,
    kind: "module",
  },
  {
    key: "staff-academics",
    path: "staff/academics",
    navLabel: "Academics",
    title: "Academics",
    description:
      "Review academic allocation, class teacher ownership, and calendar events relevant to operational delivery.",
    section: "Operations",
    roles: [ROLES.STAFF],
    icon: MenuBookRoundedIcon,
    kind: "module",
  },
  {
    key: "staff-marks",
    path: "staff/marks",
    navLabel: "Marks Entry",
    title: "Marks Entry",
    description:
      "Upload assessments, enter results, and coordinate publication for assigned classes.",
    section: "Operations",
    roles: [ROLES.STAFF],
    permissions: [PERMISSIONS.EXAMS_READ],
    icon: AssignmentTurnedInRoundedIcon,
    kind: "module",
    dashboardPriority: 3,
  },
  {
    key: "staff-students",
    path: "staff/students",
    navLabel: "Students",
    title: "Student Directory",
    description:
      "Review learner profiles, academic placement, contact details, and student records within your allowed scope.",
    section: "Operations",
    roles: [ROLES.STAFF],
    icon: SchoolRoundedIcon,
    kind: "module",
  },
  {
    key: "staff-fees",
    path: "staff/fees",
    navLabel: "Finance",
    title: "Fees & Billing",
    description:
      "Review assignments, outstanding dues, collections, and student ledgers where finance access is permitted.",
    section: "Operations",
    roles: [ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_READ],
    icon: PaymentsRoundedIcon,
    kind: "module",
    dashboardPriority: 2,
  },
  {
    key: "staff-expenses",
    path: "staff/expenses",
    navLabel: "Expenses",
    title: "Expense & Cashbook",
    description:
      "Review expense vouchers, finance parties, and cashbook transactions where expense permissions are granted.",
    section: "Operations",
    roles: [ROLES.STAFF],
    permissions: [PERMISSIONS.EXPENSES_READ],
    icon: RequestQuoteRoundedIcon,
    kind: "module",
    dashboardPriority: 4,
  },
  {
    key: "staff-transport",
    path: "staff/transport",
    navLabel: "Transport",
    title: "Transport Operations",
    description:
      "Review transport routes, assigned students, and live operational coverage from the staff workspace.",
    section: "Operations",
    roles: [ROLES.STAFF],
    permissions: [PERMISSIONS.TRANSPORT_READ],
    icon: DirectionsBusRoundedIcon,
    kind: "module",
    dashboardPriority: 4,
  },
  {
    key: "staff-communication",
    path: "staff/communication",
    navLabel: "Communication",
    title: "Staff Communication",
    description:
      "Coordinate announcements, parent updates, and classroom notifications.",
    section: "Operations",
    roles: [ROLES.STAFF],
    icon: CampaignRoundedIcon,
    kind: "module",
    dashboardPriority: 5,
    aliasPaths: ["/staff/communication/new"],
  },
  {
    key: "student-overview",
    path: "student/overview",
    navLabel: "Overview",
    title: "Student Overview",
    description: "Student home view for daily classes, results, dues, and notices.",
    section: "Student Portal",
    roles: [ROLES.STUDENT],
    icon: DashboardRoundedIcon,
    kind: "overview",
  },
  {
    key: "student-profile",
    path: "student/profile",
    navLabel: "My Profile",
    title: "My Profile",
    description:
      "View personal, guardian, and academic profile details with role-safe self-service editing.",
    section: "Student Portal",
    roles: [ROLES.STUDENT],
    icon: AccountCircleRoundedIcon,
    kind: "module",
  },
  {
    key: "student-attendance",
    path: "student/attendance",
    navLabel: "Attendance",
    title: "My Attendance",
    description:
      "Review daily attendance trends, absences, and approval statuses for the active term.",
    section: "Student Portal",
    roles: [ROLES.STUDENT],
    icon: EventAvailableRoundedIcon,
    kind: "module",
  },
  {
    key: "student-academics",
    path: "student/academics",
    navLabel: "Academics",
    title: "My Academics",
    description:
      "Review your subjects, class teacher information, and academic calendar in one self-service view.",
    section: "Student Portal",
    roles: [ROLES.STUDENT],
    icon: MenuBookRoundedIcon,
    kind: "module",
  },
  {
    key: "student-timetable",
    path: "student/timetable",
    navLabel: "Timetable",
    title: "My Timetable",
    description:
      "See your published weekly class timetable in a clean student self-service view.",
    section: "Student Portal",
    roles: [ROLES.STUDENT],
    icon: ScheduleRoundedIcon,
    kind: "module",
  },
  {
    key: "student-results",
    path: "student/results",
    navLabel: "Results",
    title: "Results & Reports",
    description:
      "Access assessments, result summaries, and academic performance reports.",
    section: "Student Portal",
    roles: [ROLES.STUDENT],
    icon: SummarizeRoundedIcon,
    kind: "module",
    dashboardPriority: 3,
  },
  {
    key: "student-fees",
    path: "student/fees",
    navLabel: "Fees",
    title: "Fees & Payments",
    description: "View invoices, due dates, receipts, and outstanding balances.",
    section: "Student Portal",
    roles: [ROLES.STUDENT],
    icon: ReceiptLongRoundedIcon,
    kind: "module",
    dashboardPriority: 2,
  },
  {
    key: "student-transport",
    path: "student/transport",
    navLabel: "Transport",
    title: "My Transport",
    description:
      "Review your assigned route, pickup location, driver details, and transport-fee information.",
    section: "Student Portal",
    roles: [ROLES.STUDENT],
    icon: DirectionsBusRoundedIcon,
    kind: "module",
    dashboardPriority: 4,
  },
  {
    key: "student-notifications",
    path: "student/notifications",
    navLabel: "Notifications",
    title: "Notifications",
    description:
      "See school announcements, circulars, and important class-level communication.",
    section: "Student Portal",
    roles: [ROLES.STUDENT],
    icon: NotificationsActiveRoundedIcon,
    kind: "module",
    dashboardPriority: 5,
  },
];

export const getDefaultRouteForRole = (role) => {
  if (role === ROLES.ADMIN) {
    return "/admin/overview";
  }

  if (role === ROLES.STAFF) {
    return "/staff/overview";
  }

  return "/student/overview";
};

const normalizeUserInput = (userOrRole) =>
  typeof userOrRole === "string"
    ? { role: userOrRole, permissions: [] }
    : {
        role: userOrRole?.role,
        permissions: userOrRole?.permissions ?? [],
      };

const hasRequiredPermissions = (user, requiredPermissions = []) => {
  if (requiredPermissions.length === 0) {
    return true;
  }

  if (user.role === ROLES.ADMIN) {
    return true;
  }

  return requiredPermissions.every(
    (permission) =>
      user.permissions.includes(permission) || user.permissions.includes("*"),
  );
};

export const getAccessibleModules = (userOrRole) => {
  const user = normalizeUserInput(userOrRole);

  return appModules.filter(
    (module) =>
      module.roles.includes(user.role) &&
      hasRequiredPermissions(user, module.permissions),
  );
};

export const getNavigationSectionsByRole = (userOrRole) => {
  const accessibleModules = getAccessibleModules(userOrRole);

  return navigationCategories
    .map((category) => {
      const categoryItems = category.items
        .map((moduleKey) => accessibleModules.find((module) => module.key === moduleKey))
        .filter(Boolean);

      if (categoryItems.length === 0) {
        return null;
      }

      return {
        key: category.key,
        title: category.title,
        items: categoryItems,
      };
    })
    .filter(Boolean);
};

export const getDashboardLinksByRole = (userOrRole) =>
  getAccessibleModules(userOrRole)
    .filter((module) => module.kind !== "overview")
    .map((module, index) => ({
      module,
      index,
    }))
    .sort(
      (left, right) =>
        (left.module.dashboardPriority ?? Number.MAX_SAFE_INTEGER) -
          (right.module.dashboardPriority ?? Number.MAX_SAFE_INTEGER) ||
        left.index - right.index,
    )
    .map(({ module }) => module);

const normalizePathname = (pathname = "") => {
  if (!pathname || pathname === "/") {
    return pathname || "/";
  }

  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
};

export const isModuleActive = (pathname, module) => {
  const normalizedPath = normalizePathname(pathname);
  const modulePath = `/${module.path}`;

  return (
    normalizedPath === modulePath ||
    normalizedPath.startsWith(`${modulePath}/`) ||
    (module.aliasPaths ?? []).some(
      (aliasPath) =>
        normalizedPath === aliasPath ||
        normalizedPath.startsWith(`${aliasPath}/`),
    )
  );
};

export const findModuleByPath = (pathname) =>
  appModules.find((module) => isModuleActive(pathname, module));

export const getModuleByKey = (key) =>
  appModules.find((module) => module.key === key);
