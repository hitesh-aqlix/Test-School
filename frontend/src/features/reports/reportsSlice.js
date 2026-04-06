import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { reportsService } from "../../services/reports/reportsService";
import { getApiErrorMessage } from "../../utils/api";
import { clearSession, logout } from "../auth/authSlice";
import {
  defaultStudentReportFilters,
  defaultStaffReportFilters,
  defaultAttendanceReportFilters,
  defaultFeeReportFilters,
  defaultExamReportFilters,
  defaultTransportReportFilters,
} from "./reportsHelpers";

const initialState = {
  studentReport: {
    data: null,
    status: "idle",
    error: null,
    filters: { ...defaultStudentReportFilters },
  },
  staffReport: {
    data: null,
    status: "idle",
    error: null,
    filters: { ...defaultStaffReportFilters },
  },
  attendanceReport: {
    data: null,
    status: "idle",
    error: null,
    filters: { ...defaultAttendanceReportFilters },
  },
  feeReport: {
    data: null,
    status: "idle",
    error: null,
    filters: { ...defaultFeeReportFilters },
  },
  examReport: {
    data: null,
    status: "idle",
    error: null,
    filters: { ...defaultExamReportFilters },
  },
  transportReport: {
    data: null,
    status: "idle",
    error: null,
    filters: { ...defaultTransportReportFilters },
  },
};

// Thunks
export const fetchStudentReport = createAsyncThunk(
  "reports/fetchStudentReport",
  async (filters, { rejectWithValue }) => {
    try {
      return await reportsService.getStudentReport(filters);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

export const fetchStaffReport = createAsyncThunk(
  "reports/fetchStaffReport",
  async (filters, { rejectWithValue }) => {
    try {
      return await reportsService.getStaffReport(filters);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

export const fetchAttendanceReport = createAsyncThunk(
  "reports/fetchAttendanceReport",
  async (filters, { rejectWithValue }) => {
    try {
      return await reportsService.getAttendanceReport(filters);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

export const fetchFeeReport = createAsyncThunk(
  "reports/fetchFeeReport",
  async (filters, { rejectWithValue }) => {
    try {
      return await reportsService.getFeeReport(filters);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

export const fetchExamReport = createAsyncThunk(
  "reports/fetchExamReport",
  async (filters, { rejectWithValue }) => {
    try {
      return await reportsService.getExamReport(filters);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

export const fetchTransportReport = createAsyncThunk(
  "reports/fetchTransportReport",
  async (filters, { rejectWithValue }) => {
    try {
      return await reportsService.getTransportReport(filters);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

const reportsSlice = createSlice({
  name: "reports",
  initialState,
  reducers: {
    setStudentReportFilters: (state, action) => {
      state.studentReport.filters = action.payload;
    },
    setStaffReportFilters: (state, action) => {
      state.staffReport.filters = action.payload;
    },
    setAttendanceReportFilters: (state, action) => {
      state.attendanceReport.filters = action.payload;
    },
    setFeeReportFilters: (state, action) => {
      state.feeReport.filters = action.payload;
    },
    setExamReportFilters: (state, action) => {
      state.examReport.filters = action.payload;
    },
    setTransportReportFilters: (state, action) => {
      state.transportReport.filters = action.payload;
    },
    clearReportsError: (state, action) => {
      const reportType = action.payload;
      if (state[reportType]) {
        state[reportType].error = null;
      }
    },
  },
  extraReducers: (builder) => {
    // Student Report
    builder
      .addCase(fetchStudentReport.pending, (state) => {
        state.studentReport.status = "loading";
        state.studentReport.error = null;
      })
      .addCase(fetchStudentReport.fulfilled, (state, action) => {
        state.studentReport.status = "succeeded";
        state.studentReport.data = action.payload;
        state.studentReport.error = null;
      })
      .addCase(fetchStudentReport.rejected, (state, action) => {
        state.studentReport.status = "failed";
        state.studentReport.error = action.payload;
      });

    // Staff Report
    builder
      .addCase(fetchStaffReport.pending, (state) => {
        state.staffReport.status = "loading";
        state.staffReport.error = null;
      })
      .addCase(fetchStaffReport.fulfilled, (state, action) => {
        state.staffReport.status = "succeeded";
        state.staffReport.data = action.payload;
        state.staffReport.error = null;
      })
      .addCase(fetchStaffReport.rejected, (state, action) => {
        state.staffReport.status = "failed";
        state.staffReport.error = action.payload;
      });

    // Attendance Report
    builder
      .addCase(fetchAttendanceReport.pending, (state) => {
        state.attendanceReport.status = "loading";
        state.attendanceReport.error = null;
      })
      .addCase(fetchAttendanceReport.fulfilled, (state, action) => {
        state.attendanceReport.status = "succeeded";
        state.attendanceReport.data = action.payload;
        state.attendanceReport.error = null;
      })
      .addCase(fetchAttendanceReport.rejected, (state, action) => {
        state.attendanceReport.status = "failed";
        state.attendanceReport.error = action.payload;
      });

    // Fee Report
    builder
      .addCase(fetchFeeReport.pending, (state) => {
        state.feeReport.status = "loading";
        state.feeReport.error = null;
      })
      .addCase(fetchFeeReport.fulfilled, (state, action) => {
        state.feeReport.status = "succeeded";
        state.feeReport.data = action.payload;
        state.feeReport.error = null;
      })
      .addCase(fetchFeeReport.rejected, (state, action) => {
        state.feeReport.status = "failed";
        state.feeReport.error = action.payload;
      });

    // Exam Report
    builder
      .addCase(fetchExamReport.pending, (state) => {
        state.examReport.status = "loading";
        state.examReport.error = null;
      })
      .addCase(fetchExamReport.fulfilled, (state, action) => {
        state.examReport.status = "succeeded";
        state.examReport.data = action.payload;
        state.examReport.error = null;
      })
      .addCase(fetchExamReport.rejected, (state, action) => {
        state.examReport.status = "failed";
        state.examReport.error = action.payload;
      });

    // Transport Report
    builder
      .addCase(fetchTransportReport.pending, (state) => {
        state.transportReport.status = "loading";
        state.transportReport.error = null;
      })
      .addCase(fetchTransportReport.fulfilled, (state, action) => {
        state.transportReport.status = "succeeded";
        state.transportReport.data = action.payload;
        state.transportReport.error = null;
      })
      .addCase(fetchTransportReport.rejected, (state, action) => {
        state.transportReport.status = "failed";
        state.transportReport.error = action.payload;
      });

    // Handle logout
    builder.addCase(logout.fulfilled, () => initialState);
    builder.addCase(clearSession, () => initialState);
  },
});

export const {
  setStudentReportFilters,
  setStaffReportFilters,
  setAttendanceReportFilters,
  setFeeReportFilters,
  setExamReportFilters,
  setTransportReportFilters,
  clearReportsError,
} = reportsSlice.actions;

export default reportsSlice.reducer;
