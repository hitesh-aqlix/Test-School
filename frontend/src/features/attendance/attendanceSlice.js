import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { attendanceService } from "../../services/attendance/attendanceService";
import { getApiErrorMessage } from "../../utils/api";
import { clearSession, logout } from "../auth/authSlice";
import {
  createPaginatedState,
  defaultAbsentFilters,
  defaultAttendanceDashboardFilters,
  defaultAttendanceHistoryFilters,
  defaultStaffRecordFilters,
  defaultStaffRegisterFilters,
  defaultStudentRecordFilters,
  defaultStudentRegisterFilters,
} from "./attendanceHelpers";

const initialState = {
  dashboard: {
    summary: null,
    status: "idle",
    error: null,
    filters: { ...defaultAttendanceDashboardFilters },
  },
  studentRegister: {
    data: null,
    status: "idle",
    mutationStatus: "idle",
    error: null,
    filters: { ...defaultStudentRegisterFilters },
  },
  staffRegister: {
    data: null,
    status: "idle",
    mutationStatus: "idle",
    error: null,
    filters: { ...defaultStaffRegisterFilters },
  },
  studentRecords: createPaginatedState({ ...defaultStudentRecordFilters }),
  staffRecords: createPaginatedState({ ...defaultStaffRecordFilters }),
  absentList: {
    list: [],
    status: "idle",
    error: null,
    filters: { ...defaultAbsentFilters },
  },
  studentHistory: {
    data: null,
    status: "idle",
    error: null,
    filters: { ...defaultAttendanceHistoryFilters },
  },
  selfStudentAttendance: {
    data: null,
    status: "idle",
    error: null,
    filters: { ...defaultAttendanceHistoryFilters },
  },
};

export const fetchAttendanceSummary = createAsyncThunk(
  "attendance/fetchSummary",
  async (_, { getState, rejectWithValue }) => {
    try {
      return await attendanceService.getSummary(getState().attendance.dashboard.filters);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load attendance summary."),
      );
    }
  },
);

export const fetchStudentAttendanceRegister = createAsyncThunk(
  "attendance/fetchStudentRegister",
  async (_, { getState, rejectWithValue }) => {
    try {
      return await attendanceService.getStudentRegister(
        getState().attendance.studentRegister.filters,
      );
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the student attendance register."),
      );
    }
  },
);

export const markStudentAttendance = createAsyncThunk(
  "attendance/markStudentAttendance",
  async (payload, { rejectWithValue }) => {
    try {
      return await attendanceService.markStudentRegister(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to save student attendance."),
      );
    }
  },
);

export const fetchStudentAttendanceRecords = createAsyncThunk(
  "attendance/fetchStudentRecords",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().attendance.studentRecords;
      return await attendanceService.getStudentRecords({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load student attendance records."),
      );
    }
  },
);

export const fetchAbsentStudents = createAsyncThunk(
  "attendance/fetchAbsentStudents",
  async (_, { getState, rejectWithValue }) => {
    try {
      return await attendanceService.getAbsentStudents(
        getState().attendance.absentList.filters,
      );
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the absent list."),
      );
    }
  },
);

export const fetchStaffAttendanceRegister = createAsyncThunk(
  "attendance/fetchStaffRegister",
  async (_, { getState, rejectWithValue }) => {
    try {
      return await attendanceService.getStaffRegister(
        getState().attendance.staffRegister.filters,
      );
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the staff attendance register."),
      );
    }
  },
);

export const markStaffAttendance = createAsyncThunk(
  "attendance/markStaffAttendance",
  async (payload, { rejectWithValue }) => {
    try {
      return await attendanceService.markStaffRegister(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to save staff attendance."),
      );
    }
  },
);

export const fetchStaffAttendanceRecords = createAsyncThunk(
  "attendance/fetchStaffRecords",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().attendance.staffRecords;
      return await attendanceService.getStaffRecords({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load staff attendance records."),
      );
    }
  },
);

export const fetchStudentAttendanceHistory = createAsyncThunk(
  "attendance/fetchStudentHistory",
  async (studentId, { getState, rejectWithValue }) => {
    try {
      return await attendanceService.getStudentHistory(
        studentId,
        getState().attendance.studentHistory.filters,
      );
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load student attendance history."),
      );
    }
  },
);

export const fetchMyStudentAttendance = createAsyncThunk(
  "attendance/fetchMyStudentAttendance",
  async (_, { getState, rejectWithValue }) => {
    try {
      return await attendanceService.getMyStudentAttendance(
        getState().attendance.selfStudentAttendance.filters,
      );
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load your attendance history."),
      );
    }
  },
);

const attendanceSlice = createSlice({
  name: "attendance",
  initialState,
  reducers: {
    setAttendanceDashboardFilters(state, action) {
      state.dashboard.filters = {
        ...state.dashboard.filters,
        ...action.payload,
      };
    },
    setStudentRegisterFilters(state, action) {
      state.studentRegister.filters = {
        ...state.studentRegister.filters,
        ...action.payload,
      };
    },
    setStaffRegisterFilters(state, action) {
      state.staffRegister.filters = {
        ...state.staffRegister.filters,
        ...action.payload,
      };
    },
    setStudentAttendanceRecordFilters(state, action) {
      state.studentRecords.filters = {
        ...state.studentRecords.filters,
        ...action.payload,
      };
      state.studentRecords.pagination.page = 1;
    },
    setStudentAttendanceRecordPage(state, action) {
      state.studentRecords.pagination.page = action.payload;
    },
    setStudentAttendanceRecordPageSize(state, action) {
      state.studentRecords.pagination.limit = action.payload;
      state.studentRecords.pagination.page = 1;
    },
    setStaffAttendanceRecordFilters(state, action) {
      state.staffRecords.filters = {
        ...state.staffRecords.filters,
        ...action.payload,
      };
      state.staffRecords.pagination.page = 1;
    },
    setStaffAttendanceRecordPage(state, action) {
      state.staffRecords.pagination.page = action.payload;
    },
    setStaffAttendanceRecordPageSize(state, action) {
      state.staffRecords.pagination.limit = action.payload;
      state.staffRecords.pagination.page = 1;
    },
    setAbsentListFilters(state, action) {
      state.absentList.filters = {
        ...state.absentList.filters,
        ...action.payload,
      };
    },
    setStudentHistoryFilters(state, action) {
      state.studentHistory.filters = {
        ...state.studentHistory.filters,
        ...action.payload,
      };
    },
    setSelfStudentAttendanceFilters(state, action) {
      state.selfStudentAttendance.filters = {
        ...state.selfStudentAttendance.filters,
        ...action.payload,
      };
    },
    clearAttendanceErrors(state) {
      state.dashboard.error = null;
      state.studentRegister.error = null;
      state.staffRegister.error = null;
      state.studentRecords.error = null;
      state.staffRecords.error = null;
      state.absentList.error = null;
      state.studentHistory.error = null;
      state.selfStudentAttendance.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendanceSummary.pending, (state) => {
        state.dashboard.status = "loading";
        state.dashboard.error = null;
      })
      .addCase(fetchAttendanceSummary.fulfilled, (state, action) => {
        state.dashboard.status = "succeeded";
        state.dashboard.summary = action.payload;
      })
      .addCase(fetchAttendanceSummary.rejected, (state, action) => {
        state.dashboard.status = "failed";
        state.dashboard.error = action.payload;
      })
      .addCase(fetchStudentAttendanceRegister.pending, (state) => {
        state.studentRegister.status = "loading";
        state.studentRegister.error = null;
      })
      .addCase(fetchStudentAttendanceRegister.fulfilled, (state, action) => {
        state.studentRegister.status = "succeeded";
        state.studentRegister.data = action.payload;
      })
      .addCase(fetchStudentAttendanceRegister.rejected, (state, action) => {
        state.studentRegister.status = "failed";
        state.studentRegister.error = action.payload;
      })
      .addCase(markStudentAttendance.pending, (state) => {
        state.studentRegister.mutationStatus = "loading";
        state.studentRegister.error = null;
      })
      .addCase(markStudentAttendance.fulfilled, (state, action) => {
        state.studentRegister.mutationStatus = "succeeded";
        state.studentRegister.data = action.payload;
      })
      .addCase(markStudentAttendance.rejected, (state, action) => {
        state.studentRegister.mutationStatus = "failed";
        state.studentRegister.error = action.payload;
      })
      .addCase(fetchStudentAttendanceRecords.pending, (state) => {
        state.studentRecords.status = "loading";
        state.studentRecords.error = null;
      })
      .addCase(fetchStudentAttendanceRecords.fulfilled, (state, action) => {
        state.studentRecords.status = "succeeded";
        state.studentRecords.list = action.payload.records;
        state.studentRecords.pagination = {
          ...state.studentRecords.pagination,
          page: action.payload.meta.page,
          limit: action.payload.meta.limit,
          total: action.payload.meta.total,
          totalPages: action.payload.meta.totalPages,
        };
      })
      .addCase(fetchStudentAttendanceRecords.rejected, (state, action) => {
        state.studentRecords.status = "failed";
        state.studentRecords.error = action.payload;
      })
      .addCase(fetchAbsentStudents.pending, (state) => {
        state.absentList.status = "loading";
        state.absentList.error = null;
      })
      .addCase(fetchAbsentStudents.fulfilled, (state, action) => {
        state.absentList.status = "succeeded";
        state.absentList.list = action.payload.records;
      })
      .addCase(fetchAbsentStudents.rejected, (state, action) => {
        state.absentList.status = "failed";
        state.absentList.error = action.payload;
      })
      .addCase(fetchStaffAttendanceRegister.pending, (state) => {
        state.staffRegister.status = "loading";
        state.staffRegister.error = null;
      })
      .addCase(fetchStaffAttendanceRegister.fulfilled, (state, action) => {
        state.staffRegister.status = "succeeded";
        state.staffRegister.data = action.payload;
      })
      .addCase(fetchStaffAttendanceRegister.rejected, (state, action) => {
        state.staffRegister.status = "failed";
        state.staffRegister.error = action.payload;
      })
      .addCase(markStaffAttendance.pending, (state) => {
        state.staffRegister.mutationStatus = "loading";
        state.staffRegister.error = null;
      })
      .addCase(markStaffAttendance.fulfilled, (state, action) => {
        state.staffRegister.mutationStatus = "succeeded";
        state.staffRegister.data = action.payload;
      })
      .addCase(markStaffAttendance.rejected, (state, action) => {
        state.staffRegister.mutationStatus = "failed";
        state.staffRegister.error = action.payload;
      })
      .addCase(fetchStaffAttendanceRecords.pending, (state) => {
        state.staffRecords.status = "loading";
        state.staffRecords.error = null;
      })
      .addCase(fetchStaffAttendanceRecords.fulfilled, (state, action) => {
        state.staffRecords.status = "succeeded";
        state.staffRecords.list = action.payload.records;
        state.staffRecords.pagination = {
          ...state.staffRecords.pagination,
          page: action.payload.meta.page,
          limit: action.payload.meta.limit,
          total: action.payload.meta.total,
          totalPages: action.payload.meta.totalPages,
        };
      })
      .addCase(fetchStaffAttendanceRecords.rejected, (state, action) => {
        state.staffRecords.status = "failed";
        state.staffRecords.error = action.payload;
      })
      .addCase(fetchStudentAttendanceHistory.pending, (state) => {
        state.studentHistory.status = "loading";
        state.studentHistory.error = null;
      })
      .addCase(fetchStudentAttendanceHistory.fulfilled, (state, action) => {
        state.studentHistory.status = "succeeded";
        state.studentHistory.data = action.payload;
      })
      .addCase(fetchStudentAttendanceHistory.rejected, (state, action) => {
        state.studentHistory.status = "failed";
        state.studentHistory.error = action.payload;
      })
      .addCase(fetchMyStudentAttendance.pending, (state) => {
        state.selfStudentAttendance.status = "loading";
        state.selfStudentAttendance.error = null;
      })
      .addCase(fetchMyStudentAttendance.fulfilled, (state, action) => {
        state.selfStudentAttendance.status = "succeeded";
        state.selfStudentAttendance.data = action.payload;
      })
      .addCase(fetchMyStudentAttendance.rejected, (state, action) => {
        state.selfStudentAttendance.status = "failed";
        state.selfStudentAttendance.error = action.payload;
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addCase(clearSession, () => initialState);
  },
});

export const {
  clearAttendanceErrors,
  setAbsentListFilters,
  setAttendanceDashboardFilters,
  setSelfStudentAttendanceFilters,
  setStaffAttendanceRecordFilters,
  setStaffAttendanceRecordPage,
  setStaffAttendanceRecordPageSize,
  setStaffRegisterFilters,
  setStudentAttendanceRecordFilters,
  setStudentAttendanceRecordPage,
  setStudentAttendanceRecordPageSize,
  setStudentHistoryFilters,
  setStudentRegisterFilters,
} = attendanceSlice.actions;

export default attendanceSlice.reducer;
