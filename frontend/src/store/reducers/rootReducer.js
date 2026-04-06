import { combineReducers } from "@reduxjs/toolkit";

import academicsReducer from "../../features/academics/academicsSlice";
import attendanceReducer from "../../features/attendance/attendanceSlice";
import authReducer from "../../features/auth/authSlice";
import communicationReducer from "../../features/communication/communicationSlice";
import dashboardReducer from "../../features/dashboard/dashboardSlice";
import expensesReducer from "../../features/expenses/expensesSlice";
import examsReducer from "../../features/exams/examsSlice";
import feesReducer from "../../features/fees/feesSlice";
import masterSetupReducer from "../../features/masterSetup/masterSetupSlice";
import reportsReducer from "../../features/reports/reportsSlice";
import schoolProfileReducer from "../../features/schoolProfile/schoolProfileSlice";
import settingsReducer from "../../features/settings/settingsSlice";
import staffReducer from "../../features/staff/staffSlice";
import studentsReducer from "../../features/students/studentsSlice";
import timetableReducer from "../../features/timetable/timetableSlice";
import transportReducer from "../../features/transport/transportSlice";

const rootReducer = combineReducers({
  academics: academicsReducer,
  attendance: attendanceReducer,
  auth: authReducer,
  communication: communicationReducer,
  dashboard: dashboardReducer,
  expenses: expensesReducer,
  exams: examsReducer,
  fees: feesReducer,
  masterSetup: masterSetupReducer,
  reports: reportsReducer,
  schoolProfile: schoolProfileReducer,
  settings: settingsReducer,
  staff: staffReducer,
  students: studentsReducer,
  timetable: timetableReducer,
  transport: transportReducer,
});

export default rootReducer;
