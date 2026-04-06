import academicsModule from "./academics/index.js";
import attendanceModule from "./attendance/index.js";
import communicationModule from "./communication/index.js";
import expensesModule from "./expenses/index.js";
import examsModule from "./exams/index.js";
import authModule from "./auth/index.js";
import dashboardModule from "./dashboard/index.js";
import feesModule from "./fees/index.js";
import masterSetupModule from "./masterSetup/index.js";
import reportsModule from "./reports/index.js";
import schoolProfileModule from "./schoolProfile/index.js";
import settingsModule from "./settings/index.js";
import staffModule from "./staff/index.js";
import studentsModule from "./students/index.js";
import timetableModule from "./timetable/index.js";
import transportModule from "./transport/index.js";
import usersModule from "./users/index.js";

export const activeModules = [
  authModule,
  dashboardModule,
  schoolProfileModule,
  masterSetupModule,
  academicsModule,
  attendanceModule,
  communicationModule,
  expensesModule,
  examsModule,
  feesModule,
  transportModule,
  timetableModule,
  studentsModule,
  staffModule,
  reportsModule,
  settingsModule,
];

export const plannedModules = [
  usersModule,
];
