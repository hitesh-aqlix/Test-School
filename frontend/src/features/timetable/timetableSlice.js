import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { getApiErrorMessage } from "../../utils/api";
import { timetableService } from "../../services/timetable/timetableService";
import { clearSession, logout } from "../auth/authSlice";
import {
  defaultClassTimetableFilters,
  defaultPeriodFilters,
  defaultTeacherTimetableFilters,
} from "../../constants/timetable/timetableConstants";

const createPaginatedBucket = (filters) => ({
  list: [],
  selectedRecord: null,
  listStatus: "idle",
  detailStatus: "idle",
  mutationStatus: "idle",
  error: null,
  filters: { ...filters },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
});

const initialState = {
  summary: {
    data: null,
    status: "idle",
    error: null,
  },
  periodMasters: createPaginatedBucket(defaultPeriodFilters),
  classTimetables: createPaginatedBucket(defaultClassTimetableFilters),
  periodOptions: {
    list: [],
    status: "idle",
    error: null,
  },
  teacherView: {
    data: null,
    status: "idle",
    error: null,
    filters: { ...defaultTeacherTimetableFilters },
  },
  studentView: {
    data: null,
    status: "idle",
    error: null,
  },
};

const syncRecord = (bucket, record) => {
  const existingIndex = bucket.list.findIndex((item) => item.id === record.id);

  if (existingIndex >= 0) {
    bucket.list[existingIndex] = record;
  } else {
    bucket.list = [record, ...bucket.list];
    bucket.pagination.total += 1;
    bucket.pagination.totalPages = Math.max(
      Math.ceil(bucket.pagination.total / bucket.pagination.limit),
      1,
    );
  }

  if (bucket.selectedRecord?.id === record.id) {
    bucket.selectedRecord = record;
  }
};

export const fetchTimetableSummary = createAsyncThunk(
  "timetable/fetchSummary",
  async (_, { rejectWithValue }) => {
    try {
      return await timetableService.getSummary();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load timetable summary."),
      );
    }
  },
);

export const fetchPeriodMasters = createAsyncThunk(
  "timetable/fetchPeriodMasters",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().timetable.periodMasters;
      return await timetableService.getPeriodMasters({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load period masters."),
      );
    }
  },
);

export const fetchPeriodMasterOptions = createAsyncThunk(
  "timetable/fetchPeriodOptions",
  async (params = {}, { rejectWithValue }) => {
    try {
      const result = await timetableService.getPeriodMasters({
        status: "active",
        limit: 50,
        ...params,
      });
      return result.records;
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load period options."),
      );
    }
  },
);

export const fetchPeriodMasterById = createAsyncThunk(
  "timetable/fetchPeriodMasterById",
  async (periodId, { rejectWithValue }) => {
    try {
      return await timetableService.getPeriodMasterById(periodId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the period master."),
      );
    }
  },
);

export const createPeriodMasterRecord = createAsyncThunk(
  "timetable/createPeriodMaster",
  async (payload, { rejectWithValue }) => {
    try {
      return await timetableService.createPeriodMaster(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the period master."),
      );
    }
  },
);

export const updatePeriodMasterRecord = createAsyncThunk(
  "timetable/updatePeriodMaster",
  async ({ periodId, payload }, { rejectWithValue }) => {
    try {
      return await timetableService.updatePeriodMaster(periodId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the period master."),
      );
    }
  },
);

export const updatePeriodMasterRecordStatus = createAsyncThunk(
  "timetable/updatePeriodMasterStatus",
  async ({ periodId, payload }, { rejectWithValue }) => {
    try {
      return await timetableService.updatePeriodMasterStatus(periodId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the period master status."),
      );
    }
  },
);

export const deactivatePeriodMasterRecord = createAsyncThunk(
  "timetable/deactivatePeriodMaster",
  async (periodId, { rejectWithValue }) => {
    try {
      return await timetableService.deactivatePeriodMaster(periodId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to deactivate the period master."),
      );
    }
  },
);

export const fetchClassTimetables = createAsyncThunk(
  "timetable/fetchClassTimetables",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().timetable.classTimetables;
      return await timetableService.getClassTimetables({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load class timetables."),
      );
    }
  },
);

export const fetchClassTimetableById = createAsyncThunk(
  "timetable/fetchClassTimetableById",
  async (timetableId, { rejectWithValue }) => {
    try {
      return await timetableService.getClassTimetableById(timetableId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the class timetable."),
      );
    }
  },
);

export const createClassTimetableRecord = createAsyncThunk(
  "timetable/createClassTimetable",
  async (payload, { rejectWithValue }) => {
    try {
      return await timetableService.createClassTimetable(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the class timetable."),
      );
    }
  },
);

export const updateClassTimetableRecord = createAsyncThunk(
  "timetable/updateClassTimetable",
  async ({ timetableId, payload }, { rejectWithValue }) => {
    try {
      return await timetableService.updateClassTimetable(timetableId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the class timetable."),
      );
    }
  },
);

export const updateClassTimetableRecordStatus = createAsyncThunk(
  "timetable/updateClassTimetableStatus",
  async ({ timetableId, payload }, { rejectWithValue }) => {
    try {
      return await timetableService.updateClassTimetableStatus(
        timetableId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the timetable status."),
      );
    }
  },
);

export const deactivateClassTimetableRecord = createAsyncThunk(
  "timetable/deactivateClassTimetable",
  async (timetableId, { rejectWithValue }) => {
    try {
      return await timetableService.deactivateClassTimetable(timetableId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to deactivate the class timetable."),
      );
    }
  },
);

export const fetchTeacherTimetableView = createAsyncThunk(
  "timetable/fetchTeacherView",
  async ({ selfOnly = false } = {}, { getState, rejectWithValue }) => {
    try {
      const filters = getState().timetable.teacherView.filters;
      return selfOnly
        ? await timetableService.getMyTeacherTimetable(filters)
        : await timetableService.getTeacherTimetables(filters);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load teacher timetables."),
      );
    }
  },
);

export const fetchStudentTimetableView = createAsyncThunk(
  "timetable/fetchStudentView",
  async (_, { rejectWithValue }) => {
    try {
      return await timetableService.getMyStudentTimetable();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the student timetable."),
      );
    }
  },
);

const timetableSlice = createSlice({
  name: "timetable",
  initialState,
  reducers: {
    setPeriodFilters(state, action) {
      state.periodMasters.filters = {
        ...state.periodMasters.filters,
        ...action.payload,
      };
      state.periodMasters.pagination.page = 1;
    },
    setPeriodPage(state, action) {
      state.periodMasters.pagination.page = action.payload;
    },
    setPeriodPageSize(state, action) {
      state.periodMasters.pagination.limit = action.payload;
      state.periodMasters.pagination.page = 1;
    },
    clearSelectedPeriodMaster(state) {
      state.periodMasters.selectedRecord = null;
      state.periodMasters.detailStatus = "idle";
      state.periodMasters.error = null;
    },
    setClassTimetableFilters(state, action) {
      state.classTimetables.filters = {
        ...state.classTimetables.filters,
        ...action.payload,
      };
      state.classTimetables.pagination.page = 1;
    },
    setClassTimetablePage(state, action) {
      state.classTimetables.pagination.page = action.payload;
    },
    setClassTimetablePageSize(state, action) {
      state.classTimetables.pagination.limit = action.payload;
      state.classTimetables.pagination.page = 1;
    },
    clearSelectedClassTimetable(state) {
      state.classTimetables.selectedRecord = null;
      state.classTimetables.detailStatus = "idle";
      state.classTimetables.error = null;
    },
    setTeacherTimetableFilters(state, action) {
      state.teacherView.filters = {
        ...state.teacherView.filters,
        ...action.payload,
      };
    },
    clearTimetableErrors(state) {
      state.summary.error = null;
      state.periodMasters.error = null;
      state.classTimetables.error = null;
      state.periodOptions.error = null;
      state.teacherView.error = null;
      state.studentView.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTimetableSummary.pending, (state) => {
        state.summary.status = "loading";
        state.summary.error = null;
      })
      .addCase(fetchTimetableSummary.fulfilled, (state, action) => {
        state.summary.status = "succeeded";
        state.summary.data = action.payload;
      })
      .addCase(fetchTimetableSummary.rejected, (state, action) => {
        state.summary.status = "failed";
        state.summary.error = action.payload;
      })
      .addCase(fetchPeriodMasters.pending, (state) => {
        state.periodMasters.listStatus = "loading";
        state.periodMasters.error = null;
      })
      .addCase(fetchPeriodMasters.fulfilled, (state, action) => {
        state.periodMasters.listStatus = "succeeded";
        state.periodMasters.list = action.payload.records;
        state.periodMasters.pagination = {
          ...state.periodMasters.pagination,
          page: action.payload.meta.page,
          limit: action.payload.meta.limit,
          total: action.payload.meta.total,
          totalPages: action.payload.meta.totalPages,
        };
      })
      .addCase(fetchPeriodMasters.rejected, (state, action) => {
        state.periodMasters.listStatus = "failed";
        state.periodMasters.error = action.payload;
      })
      .addCase(fetchPeriodMasterOptions.pending, (state) => {
        state.periodOptions.status = "loading";
        state.periodOptions.error = null;
      })
      .addCase(fetchPeriodMasterOptions.fulfilled, (state, action) => {
        state.periodOptions.status = "succeeded";
        state.periodOptions.list = action.payload;
      })
      .addCase(fetchPeriodMasterOptions.rejected, (state, action) => {
        state.periodOptions.status = "failed";
        state.periodOptions.error = action.payload;
      })
      .addCase(fetchPeriodMasterById.pending, (state) => {
        state.periodMasters.detailStatus = "loading";
        state.periodMasters.error = null;
      })
      .addCase(fetchPeriodMasterById.fulfilled, (state, action) => {
        state.periodMasters.detailStatus = "succeeded";
        state.periodMasters.selectedRecord = action.payload;
      })
      .addCase(fetchPeriodMasterById.rejected, (state, action) => {
        state.periodMasters.detailStatus = "failed";
        state.periodMasters.error = action.payload;
      })
      .addCase(fetchClassTimetables.pending, (state) => {
        state.classTimetables.listStatus = "loading";
        state.classTimetables.error = null;
      })
      .addCase(fetchClassTimetables.fulfilled, (state, action) => {
        state.classTimetables.listStatus = "succeeded";
        state.classTimetables.list = action.payload.records;
        state.classTimetables.pagination = {
          ...state.classTimetables.pagination,
          page: action.payload.meta.page,
          limit: action.payload.meta.limit,
          total: action.payload.meta.total,
          totalPages: action.payload.meta.totalPages,
        };
      })
      .addCase(fetchClassTimetables.rejected, (state, action) => {
        state.classTimetables.listStatus = "failed";
        state.classTimetables.error = action.payload;
      })
      .addCase(fetchClassTimetableById.pending, (state) => {
        state.classTimetables.detailStatus = "loading";
        state.classTimetables.error = null;
      })
      .addCase(fetchClassTimetableById.fulfilled, (state, action) => {
        state.classTimetables.detailStatus = "succeeded";
        state.classTimetables.selectedRecord = action.payload;
      })
      .addCase(fetchClassTimetableById.rejected, (state, action) => {
        state.classTimetables.detailStatus = "failed";
        state.classTimetables.error = action.payload;
      })
      .addCase(fetchTeacherTimetableView.pending, (state) => {
        state.teacherView.status = "loading";
        state.teacherView.error = null;
      })
      .addCase(fetchTeacherTimetableView.fulfilled, (state, action) => {
        state.teacherView.status = "succeeded";
        state.teacherView.data = action.payload;
      })
      .addCase(fetchTeacherTimetableView.rejected, (state, action) => {
        state.teacherView.status = "failed";
        state.teacherView.error = action.payload;
      })
      .addCase(fetchStudentTimetableView.pending, (state) => {
        state.studentView.status = "loading";
        state.studentView.error = null;
      })
      .addCase(fetchStudentTimetableView.fulfilled, (state, action) => {
        state.studentView.status = "succeeded";
        state.studentView.data = action.payload;
      })
      .addCase(fetchStudentTimetableView.rejected, (state, action) => {
        state.studentView.status = "failed";
        state.studentView.error = action.payload;
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addCase(clearSession, () => initialState)
      .addMatcher(
        (action) =>
          [
            createPeriodMasterRecord.pending.type,
            updatePeriodMasterRecord.pending.type,
            updatePeriodMasterRecordStatus.pending.type,
            deactivatePeriodMasterRecord.pending.type,
          ].includes(action.type),
        (state) => {
          state.periodMasters.mutationStatus = "loading";
          state.periodMasters.error = null;
        },
      )
      .addMatcher(
        (action) =>
          [
            createPeriodMasterRecord.fulfilled.type,
            updatePeriodMasterRecord.fulfilled.type,
            updatePeriodMasterRecordStatus.fulfilled.type,
            deactivatePeriodMasterRecord.fulfilled.type,
          ].includes(action.type),
        (state, action) => {
          state.periodMasters.mutationStatus = "succeeded";
          syncRecord(state.periodMasters, action.payload);
          state.periodMasters.selectedRecord = action.payload;
        },
      )
      .addMatcher(
        (action) =>
          [
            createPeriodMasterRecord.rejected.type,
            updatePeriodMasterRecord.rejected.type,
            updatePeriodMasterRecordStatus.rejected.type,
            deactivatePeriodMasterRecord.rejected.type,
          ].includes(action.type),
        (state, action) => {
          state.periodMasters.mutationStatus = "failed";
          state.periodMasters.error = action.payload;
        },
      )
      .addMatcher(
        (action) =>
          [
            createClassTimetableRecord.pending.type,
            updateClassTimetableRecord.pending.type,
            updateClassTimetableRecordStatus.pending.type,
            deactivateClassTimetableRecord.pending.type,
          ].includes(action.type),
        (state) => {
          state.classTimetables.mutationStatus = "loading";
          state.classTimetables.error = null;
        },
      )
      .addMatcher(
        (action) =>
          [
            createClassTimetableRecord.fulfilled.type,
            updateClassTimetableRecord.fulfilled.type,
            updateClassTimetableRecordStatus.fulfilled.type,
            deactivateClassTimetableRecord.fulfilled.type,
          ].includes(action.type),
        (state, action) => {
          state.classTimetables.mutationStatus = "succeeded";
          syncRecord(state.classTimetables, action.payload);
          state.classTimetables.selectedRecord = action.payload;
        },
      )
      .addMatcher(
        (action) =>
          [
            createClassTimetableRecord.rejected.type,
            updateClassTimetableRecord.rejected.type,
            updateClassTimetableRecordStatus.rejected.type,
            deactivateClassTimetableRecord.rejected.type,
          ].includes(action.type),
        (state, action) => {
          state.classTimetables.mutationStatus = "failed";
          state.classTimetables.error = action.payload;
        },
      );
  },
});

export const {
  clearSelectedClassTimetable,
  clearSelectedPeriodMaster,
  clearTimetableErrors,
  setClassTimetableFilters,
  setClassTimetablePage,
  setClassTimetablePageSize,
  setPeriodFilters,
  setPeriodPage,
  setPeriodPageSize,
  setTeacherTimetableFilters,
} = timetableSlice.actions;

export default timetableSlice.reducer;
