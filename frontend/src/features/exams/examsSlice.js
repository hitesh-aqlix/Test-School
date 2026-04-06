import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { examsService } from "../../services/exams/examsService";
import { getApiErrorMessage } from "../../utils/api";
import { clearSession, logout } from "../auth/authSlice";
import {
  defaultClassResultFilters,
  defaultExamScheduleFilters,
} from "../../constants/exams/examsConstants";
import {
  applyPaginatedPayload,
  createPaginatedBucket,
  syncRecord,
} from "./examsHelpers";

const initialState = {
  summary: {
    data: null,
    status: "idle",
    error: null,
  },
  schedules: createPaginatedBucket(defaultExamScheduleFilters),
  examTypeOptions: {
    list: [],
    status: "idle",
    error: null,
  },
  marksRegister: {
    scheduleId: "",
    data: null,
    status: "idle",
    saveStatus: "idle",
    error: null,
  },
  classResults: {
    ...createPaginatedBucket(defaultClassResultFilters),
    summary: null,
    schedule: null,
  },
  resultDetail: {
    data: null,
    status: "idle",
    error: null,
  },
  studentResults: {
    data: null,
    status: "idle",
    error: null,
  },
};

export const fetchExamSummary = createAsyncThunk(
  "exams/fetchSummary",
  async (_, { rejectWithValue }) => {
    try {
      return await examsService.getSummary();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the exams summary."),
      );
    }
  },
);

export const fetchExamSchedules = createAsyncThunk(
  "exams/fetchSchedules",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().exams.schedules;
      return await examsService.getSchedules({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load exam schedules."),
      );
    }
  },
);

export const fetchExamScheduleById = createAsyncThunk(
  "exams/fetchScheduleById",
  async (scheduleId, { rejectWithValue }) => {
    try {
      return await examsService.getScheduleById(scheduleId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the exam schedule."),
      );
    }
  },
);

export const createExamScheduleRecord = createAsyncThunk(
  "exams/createSchedule",
  async (payload, { rejectWithValue }) => {
    try {
      return await examsService.createSchedule(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the exam schedule."),
      );
    }
  },
);

export const updateExamScheduleRecord = createAsyncThunk(
  "exams/updateSchedule",
  async ({ scheduleId, payload }, { rejectWithValue }) => {
    try {
      return await examsService.updateSchedule(scheduleId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the exam schedule."),
      );
    }
  },
);

export const updateExamScheduleRecordStatus = createAsyncThunk(
  "exams/updateScheduleStatus",
  async ({ scheduleId, payload }, { rejectWithValue }) => {
    try {
      return await examsService.updateScheduleStatus(scheduleId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the exam schedule status."),
      );
    }
  },
);

export const deactivateExamScheduleRecord = createAsyncThunk(
  "exams/deactivateSchedule",
  async (scheduleId, { rejectWithValue }) => {
    try {
      return await examsService.deactivateSchedule(scheduleId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to deactivate the exam schedule."),
      );
    }
  },
);

export const fetchExamTypeOptions = createAsyncThunk(
  "exams/fetchExamTypeOptions",
  async (_, { rejectWithValue }) => {
    try {
      return await examsService.getExamTypeOptions();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load exam type options."),
      );
    }
  },
);

export const fetchMarksRegister = createAsyncThunk(
  "exams/fetchMarksRegister",
  async (scheduleId, { getState, rejectWithValue }) => {
    try {
      const resolvedScheduleId =
        scheduleId ?? getState().exams.marksRegister.scheduleId;

      return {
        scheduleId: resolvedScheduleId,
        data: await examsService.getMarksRegister(resolvedScheduleId),
      };
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the marks register."),
      );
    }
  },
);

export const saveMarksRegister = createAsyncThunk(
  "exams/saveMarksRegister",
  async ({ scheduleId, payload }, { rejectWithValue }) => {
    try {
      return {
        scheduleId,
        data: await examsService.saveMarksRegister(scheduleId, payload),
      };
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to save the marks register."),
      );
    }
  },
);

export const fetchClassResults = createAsyncThunk(
  "exams/fetchClassResults",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().exams.classResults;
      return await examsService.getClassResults({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load class results."),
      );
    }
  },
);

export const fetchExamResultById = createAsyncThunk(
  "exams/fetchResultById",
  async ({ resultId, selfOnly = false }, { rejectWithValue }) => {
    try {
      return selfOnly
        ? await examsService.getMyResultById(resultId)
        : await examsService.getResultById(resultId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the exam result."),
      );
    }
  },
);

export const fetchStudentResults = createAsyncThunk(
  "exams/fetchStudentResults",
  async (studentId, { rejectWithValue }) => {
    try {
      return await examsService.getStudentResults(studentId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the student results."),
      );
    }
  },
);

export const fetchMyResults = createAsyncThunk(
  "exams/fetchMyResults",
  async (_, { rejectWithValue }) => {
    try {
      return await examsService.getMyResults();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load your results."),
      );
    }
  },
);

const examsSlice = createSlice({
  name: "exams",
  initialState,
  reducers: {
    setExamScheduleFilters(state, action) {
      state.schedules.filters = {
        ...state.schedules.filters,
        ...action.payload,
      };
      state.schedules.pagination.page = 1;
    },
    setExamSchedulePage(state, action) {
      state.schedules.pagination.page = action.payload;
    },
    setExamSchedulePageSize(state, action) {
      state.schedules.pagination.limit = action.payload;
      state.schedules.pagination.page = 1;
    },
    clearSelectedExamSchedule(state) {
      state.schedules.selectedRecord = null;
      state.schedules.detailStatus = "idle";
      state.schedules.error = null;
    },
    setMarksRegisterScheduleId(state, action) {
      state.marksRegister.scheduleId = action.payload;
      state.marksRegister.data = null;
      state.marksRegister.status = "idle";
      state.marksRegister.error = null;
    },
    setClassResultFilters(state, action) {
      state.classResults.filters = {
        ...state.classResults.filters,
        ...action.payload,
      };
      state.classResults.pagination.page = 1;
    },
    setClassResultPage(state, action) {
      state.classResults.pagination.page = action.payload;
    },
    setClassResultPageSize(state, action) {
      state.classResults.pagination.limit = action.payload;
      state.classResults.pagination.page = 1;
    },
    clearExamResultDetail(state) {
      state.resultDetail.data = null;
      state.resultDetail.status = "idle";
      state.resultDetail.error = null;
    },
    clearExamsError(state) {
      state.summary.error = null;
      state.schedules.error = null;
      state.examTypeOptions.error = null;
      state.marksRegister.error = null;
      state.classResults.error = null;
      state.resultDetail.error = null;
      state.studentResults.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExamSummary.pending, (state) => {
        state.summary.status = "loading";
        state.summary.error = null;
      })
      .addCase(fetchExamSummary.fulfilled, (state, action) => {
        state.summary.status = "succeeded";
        state.summary.data = action.payload;
      })
      .addCase(fetchExamSummary.rejected, (state, action) => {
        state.summary.status = "failed";
        state.summary.error = action.payload;
      })
      .addCase(fetchExamSchedules.pending, (state) => {
        state.schedules.listStatus = "loading";
        state.schedules.error = null;
      })
      .addCase(fetchExamSchedules.fulfilled, (state, action) => {
        state.schedules.listStatus = "succeeded";
        applyPaginatedPayload(state.schedules, action.payload);
      })
      .addCase(fetchExamSchedules.rejected, (state, action) => {
        state.schedules.listStatus = "failed";
        state.schedules.error = action.payload;
      })
      .addCase(fetchExamScheduleById.pending, (state) => {
        state.schedules.detailStatus = "loading";
        state.schedules.error = null;
      })
      .addCase(fetchExamScheduleById.fulfilled, (state, action) => {
        state.schedules.detailStatus = "succeeded";
        state.schedules.selectedRecord = action.payload;
      })
      .addCase(fetchExamScheduleById.rejected, (state, action) => {
        state.schedules.detailStatus = "failed";
        state.schedules.error = action.payload;
      })
      .addCase(fetchExamTypeOptions.pending, (state) => {
        state.examTypeOptions.status = "loading";
        state.examTypeOptions.error = null;
      })
      .addCase(fetchExamTypeOptions.fulfilled, (state, action) => {
        state.examTypeOptions.status = "succeeded";
        state.examTypeOptions.list = action.payload;
      })
      .addCase(fetchExamTypeOptions.rejected, (state, action) => {
        state.examTypeOptions.status = "failed";
        state.examTypeOptions.error = action.payload;
      })
      .addCase(fetchMarksRegister.pending, (state) => {
        state.marksRegister.status = "loading";
        state.marksRegister.error = null;
      })
      .addCase(fetchMarksRegister.fulfilled, (state, action) => {
        state.marksRegister.status = "succeeded";
        state.marksRegister.scheduleId = action.payload.scheduleId;
        state.marksRegister.data = action.payload.data;
      })
      .addCase(fetchMarksRegister.rejected, (state, action) => {
        state.marksRegister.status = "failed";
        state.marksRegister.error = action.payload;
      })
      .addCase(saveMarksRegister.pending, (state) => {
        state.marksRegister.saveStatus = "loading";
        state.marksRegister.error = null;
      })
      .addCase(saveMarksRegister.fulfilled, (state, action) => {
        state.marksRegister.saveStatus = "succeeded";
        state.marksRegister.scheduleId = action.payload.scheduleId;
        state.marksRegister.data = action.payload.data;
      })
      .addCase(saveMarksRegister.rejected, (state, action) => {
        state.marksRegister.saveStatus = "failed";
        state.marksRegister.error = action.payload;
      })
      .addCase(fetchClassResults.pending, (state) => {
        state.classResults.listStatus = "loading";
        state.classResults.error = null;
      })
      .addCase(fetchClassResults.fulfilled, (state, action) => {
        state.classResults.listStatus = "succeeded";
        applyPaginatedPayload(state.classResults, action.payload);
        state.classResults.summary = action.payload.summary;
        state.classResults.schedule = action.payload.schedule;
      })
      .addCase(fetchClassResults.rejected, (state, action) => {
        state.classResults.listStatus = "failed";
        state.classResults.error = action.payload;
      })
      .addCase(fetchExamResultById.pending, (state) => {
        state.resultDetail.status = "loading";
        state.resultDetail.error = null;
      })
      .addCase(fetchExamResultById.fulfilled, (state, action) => {
        state.resultDetail.status = "succeeded";
        state.resultDetail.data = action.payload;
      })
      .addCase(fetchExamResultById.rejected, (state, action) => {
        state.resultDetail.status = "failed";
        state.resultDetail.error = action.payload;
      })
      .addCase(fetchStudentResults.pending, (state) => {
        state.studentResults.status = "loading";
        state.studentResults.error = null;
      })
      .addCase(fetchStudentResults.fulfilled, (state, action) => {
        state.studentResults.status = "succeeded";
        state.studentResults.data = action.payload;
      })
      .addCase(fetchStudentResults.rejected, (state, action) => {
        state.studentResults.status = "failed";
        state.studentResults.error = action.payload;
      })
      .addCase(fetchMyResults.pending, (state) => {
        state.studentResults.status = "loading";
        state.studentResults.error = null;
      })
      .addCase(fetchMyResults.fulfilled, (state, action) => {
        state.studentResults.status = "succeeded";
        state.studentResults.data = action.payload;
      })
      .addCase(fetchMyResults.rejected, (state, action) => {
        state.studentResults.status = "failed";
        state.studentResults.error = action.payload;
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addCase(clearSession, () => initialState)
      .addMatcher(
        (action) =>
          [
            createExamScheduleRecord.pending.type,
            updateExamScheduleRecord.pending.type,
            updateExamScheduleRecordStatus.pending.type,
            deactivateExamScheduleRecord.pending.type,
          ].includes(action.type),
        (state) => {
          state.schedules.mutationStatus = "loading";
          state.schedules.error = null;
        },
      )
      .addMatcher(
        (action) =>
          [
            createExamScheduleRecord.fulfilled.type,
            updateExamScheduleRecord.fulfilled.type,
            updateExamScheduleRecordStatus.fulfilled.type,
            deactivateExamScheduleRecord.fulfilled.type,
          ].includes(action.type),
        (state, action) => {
          state.schedules.mutationStatus = "succeeded";
          syncRecord(state.schedules, action.payload);
          state.schedules.selectedRecord = action.payload;
        },
      )
      .addMatcher(
        (action) =>
          [
            createExamScheduleRecord.rejected.type,
            updateExamScheduleRecord.rejected.type,
            updateExamScheduleRecordStatus.rejected.type,
            deactivateExamScheduleRecord.rejected.type,
          ].includes(action.type),
        (state, action) => {
          state.schedules.mutationStatus = "failed";
          state.schedules.error = action.payload;
        },
      );
  },
});

export const {
  clearExamResultDetail,
  clearExamsError,
  clearSelectedExamSchedule,
  setClassResultFilters,
  setClassResultPage,
  setClassResultPageSize,
  setExamScheduleFilters,
  setExamSchedulePage,
  setExamSchedulePageSize,
  setMarksRegisterScheduleId,
} = examsSlice.actions;

export default examsSlice.reducer;
