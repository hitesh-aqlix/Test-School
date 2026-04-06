import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { academicsService } from "../../services/academics/academicsService";
import { getApiErrorMessage } from "../../utils/api";
import { clearSession, logout } from "../auth/authSlice";
import {
  defaultAcademicCalendarFilters,
  defaultAcademicFilters,
} from "./academicsHelpers";

const createInitialBucket = () => ({
  list: [],
  selectedRecord: null,
  listStatus: "idle",
  detailStatus: "idle",
  mutationStatus: "idle",
  error: null,
  filters: { ...defaultAcademicFilters },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
});

const emptyBucket = createInitialBucket();

const initialState = {
  summary: {
    data: null,
    status: "idle",
    error: null,
  },
  calendar: {
    data: null,
    status: "idle",
    error: null,
    filters: { ...defaultAcademicCalendarFilters },
  },
  studentView: {
    data: null,
    status: "idle",
    error: null,
    filters: { ...defaultAcademicCalendarFilters },
  },
  byKey: {},
};

const ensureBucket = (state, entityKey) => {
  if (!state.byKey[entityKey]) {
    state.byKey[entityKey] = createInitialBucket();
  }

  return state.byKey[entityKey];
};

const syncRecord = (bucket, record) => {
  if (!record) {
    return;
  }

  const existingIndex = bucket.list.findIndex((item) => item.id === record.id);

  if (existingIndex >= 0) {
    bucket.list[existingIndex] = record;
  }

  if (bucket.selectedRecord?.id === record.id) {
    bucket.selectedRecord = record;
  }
};

export const fetchAcademicSummary = createAsyncThunk(
  "academics/fetchSummary",
  async (_, { rejectWithValue }) => {
    try {
      return await academicsService.getSummary();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the academics summary."),
      );
    }
  },
);

export const fetchAcademicCalendar = createAsyncThunk(
  "academics/fetchCalendar",
  async (_, { getState, rejectWithValue }) => {
    try {
      return await academicsService.getCalendar(getState().academics.calendar.filters);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the academic calendar."),
      );
    }
  },
);

export const fetchStudentAcademicView = createAsyncThunk(
  "academics/fetchStudentView",
  async (_, { getState, rejectWithValue }) => {
    try {
      return await academicsService.getStudentView(
        getState().academics.studentView.filters,
      );
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the student academics view."),
      );
    }
  },
);

export const fetchAcademicRecords = createAsyncThunk(
  "academics/fetchRecords",
  async (entityKey, { getState, rejectWithValue }) => {
    try {
      const bucket = getState().academics.byKey[entityKey] ?? emptyBucket;
      const response = await academicsService.getRecords(entityKey, {
        ...bucket.filters,
        page: bucket.pagination.page,
        limit: bucket.pagination.limit,
      });

      return {
        entityKey,
        ...response,
      };
    } catch (error) {
      return rejectWithValue({
        entityKey,
        message: getApiErrorMessage(
          error,
          "Unable to load the academics records.",
        ),
      });
    }
  },
);

export const fetchAcademicRecordById = createAsyncThunk(
  "academics/fetchRecordById",
  async ({ entityKey, recordId }, { rejectWithValue }) => {
    try {
      const record = await academicsService.getRecordById(entityKey, recordId);

      return {
        entityKey,
        record,
      };
    } catch (error) {
      return rejectWithValue({
        entityKey,
        message: getApiErrorMessage(error, "Unable to load the selected record."),
      });
    }
  },
);

export const createAcademicEntityRecord = createAsyncThunk(
  "academics/createRecord",
  async ({ entityKey, payload }, { rejectWithValue }) => {
    try {
      const record = await academicsService.createRecord(entityKey, payload);

      return {
        entityKey,
        record,
      };
    } catch (error) {
      return rejectWithValue({
        entityKey,
        message: getApiErrorMessage(error, "Unable to create the record."),
      });
    }
  },
);

export const updateAcademicEntityRecord = createAsyncThunk(
  "academics/updateRecord",
  async ({ entityKey, recordId, payload }, { rejectWithValue }) => {
    try {
      const record = await academicsService.updateRecord(
        entityKey,
        recordId,
        payload,
      );

      return {
        entityKey,
        record,
      };
    } catch (error) {
      return rejectWithValue({
        entityKey,
        message: getApiErrorMessage(error, "Unable to update the record."),
      });
    }
  },
);

export const updateAcademicEntityRecordStatus = createAsyncThunk(
  "academics/updateRecordStatus",
  async ({ entityKey, recordId, payload }, { rejectWithValue }) => {
    try {
      const record = await academicsService.updateRecordStatus(
        entityKey,
        recordId,
        payload,
      );

      return {
        entityKey,
        record,
      };
    } catch (error) {
      return rejectWithValue({
        entityKey,
        message: getApiErrorMessage(error, "Unable to update the record status."),
      });
    }
  },
);

export const deactivateAcademicEntityRecord = createAsyncThunk(
  "academics/deactivateRecord",
  async ({ entityKey, recordId }, { rejectWithValue }) => {
    try {
      const record = await academicsService.deactivateRecord(entityKey, recordId);

      return {
        entityKey,
        record,
      };
    } catch (error) {
      return rejectWithValue({
        entityKey,
        message: getApiErrorMessage(error, "Unable to deactivate the record."),
      });
    }
  },
);

const academicsSlice = createSlice({
  name: "academics",
  initialState,
  reducers: {
    setAcademicFilters(state, action) {
      const { entityKey, filters } = action.payload;
      const bucket = ensureBucket(state, entityKey);

      bucket.filters = {
        ...bucket.filters,
        ...filters,
      };
      bucket.pagination.page = 1;
    },
    setAcademicPage(state, action) {
      const { entityKey, page } = action.payload;
      const bucket = ensureBucket(state, entityKey);
      bucket.pagination.page = page;
    },
    setAcademicPageSize(state, action) {
      const { entityKey, limit } = action.payload;
      const bucket = ensureBucket(state, entityKey);
      bucket.pagination.limit = limit;
      bucket.pagination.page = 1;
    },
    clearSelectedAcademicRecord(state, action) {
      const bucket = ensureBucket(state, action.payload);
      bucket.selectedRecord = null;
      bucket.detailStatus = "idle";
      bucket.error = null;
    },
    clearAcademicEntityError(state, action) {
      const bucket = ensureBucket(state, action.payload);
      bucket.error = null;
    },
    setAcademicCalendarFilters(state, action) {
      state.calendar.filters = {
        ...state.calendar.filters,
        ...action.payload,
      };
    },
    setStudentAcademicFilters(state, action) {
      state.studentView.filters = {
        ...state.studentView.filters,
        ...action.payload,
      };
    },
    clearAcademicOverviewErrors(state) {
      state.summary.error = null;
      state.calendar.error = null;
      state.studentView.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAcademicSummary.pending, (state) => {
        state.summary.status = "loading";
        state.summary.error = null;
      })
      .addCase(fetchAcademicSummary.fulfilled, (state, action) => {
        state.summary.status = "succeeded";
        state.summary.data = action.payload;
      })
      .addCase(fetchAcademicSummary.rejected, (state, action) => {
        state.summary.status = "failed";
        state.summary.error = action.payload;
      })
      .addCase(fetchAcademicCalendar.pending, (state) => {
        state.calendar.status = "loading";
        state.calendar.error = null;
      })
      .addCase(fetchAcademicCalendar.fulfilled, (state, action) => {
        state.calendar.status = "succeeded";
        state.calendar.data = action.payload;
      })
      .addCase(fetchAcademicCalendar.rejected, (state, action) => {
        state.calendar.status = "failed";
        state.calendar.error = action.payload;
      })
      .addCase(fetchStudentAcademicView.pending, (state) => {
        state.studentView.status = "loading";
        state.studentView.error = null;
      })
      .addCase(fetchStudentAcademicView.fulfilled, (state, action) => {
        state.studentView.status = "succeeded";
        state.studentView.data = action.payload;
      })
      .addCase(fetchStudentAcademicView.rejected, (state, action) => {
        state.studentView.status = "failed";
        state.studentView.error = action.payload;
      })
      .addCase(fetchAcademicRecords.pending, (state, action) => {
        const bucket = ensureBucket(state, action.meta.arg);
        bucket.listStatus = "loading";
        bucket.error = null;
      })
      .addCase(fetchAcademicRecords.fulfilled, (state, action) => {
        const bucket = ensureBucket(state, action.payload.entityKey);
        bucket.list = action.payload.records;
        bucket.listStatus = "succeeded";
        bucket.error = null;
        bucket.pagination = {
          ...bucket.pagination,
          page: action.payload.meta.page,
          limit: action.payload.meta.limit,
          total: action.payload.meta.total,
          totalPages: action.payload.meta.totalPages,
        };
      })
      .addCase(fetchAcademicRecords.rejected, (state, action) => {
        const bucket = ensureBucket(state, action.payload?.entityKey ?? action.meta.arg);
        bucket.listStatus = "failed";
        bucket.error = action.payload?.message ?? "Unable to load records.";
      })
      .addCase(fetchAcademicRecordById.pending, (state, action) => {
        const bucket = ensureBucket(state, action.meta.arg.entityKey);
        bucket.detailStatus = "loading";
        bucket.error = null;
      })
      .addCase(fetchAcademicRecordById.fulfilled, (state, action) => {
        const bucket = ensureBucket(state, action.payload.entityKey);
        bucket.selectedRecord = action.payload.record;
        bucket.detailStatus = "succeeded";
        bucket.error = null;
      })
      .addCase(fetchAcademicRecordById.rejected, (state, action) => {
        const bucket = ensureBucket(
          state,
          action.payload?.entityKey ?? action.meta.arg.entityKey,
        );
        bucket.detailStatus = "failed";
        bucket.error = action.payload?.message ?? "Unable to load the record.";
      })
      .addCase(createAcademicEntityRecord.pending, (state, action) => {
        const bucket = ensureBucket(state, action.meta.arg.entityKey);
        bucket.mutationStatus = "loading";
        bucket.error = null;
      })
      .addCase(createAcademicEntityRecord.fulfilled, (state, action) => {
        const bucket = ensureBucket(state, action.payload.entityKey);
        bucket.mutationStatus = "succeeded";
        bucket.selectedRecord = action.payload.record;
        bucket.list = [action.payload.record, ...bucket.list];
        bucket.pagination.total += 1;
        bucket.pagination.totalPages = Math.max(
          Math.ceil(bucket.pagination.total / bucket.pagination.limit),
          1,
        );
      })
      .addCase(createAcademicEntityRecord.rejected, (state, action) => {
        const bucket = ensureBucket(
          state,
          action.payload?.entityKey ?? action.meta.arg.entityKey,
        );
        bucket.mutationStatus = "failed";
        bucket.error = action.payload?.message ?? "Unable to create the record.";
      })
      .addCase(updateAcademicEntityRecord.pending, (state, action) => {
        const bucket = ensureBucket(state, action.meta.arg.entityKey);
        bucket.mutationStatus = "loading";
        bucket.error = null;
      })
      .addCase(updateAcademicEntityRecord.fulfilled, (state, action) => {
        const bucket = ensureBucket(state, action.payload.entityKey);
        bucket.mutationStatus = "succeeded";
        syncRecord(bucket, action.payload.record);
      })
      .addCase(updateAcademicEntityRecord.rejected, (state, action) => {
        const bucket = ensureBucket(
          state,
          action.payload?.entityKey ?? action.meta.arg.entityKey,
        );
        bucket.mutationStatus = "failed";
        bucket.error = action.payload?.message ?? "Unable to update the record.";
      })
      .addCase(updateAcademicEntityRecordStatus.pending, (state, action) => {
        const bucket = ensureBucket(state, action.meta.arg.entityKey);
        bucket.mutationStatus = "loading";
        bucket.error = null;
      })
      .addCase(updateAcademicEntityRecordStatus.fulfilled, (state, action) => {
        const bucket = ensureBucket(state, action.payload.entityKey);
        bucket.mutationStatus = "succeeded";
        syncRecord(bucket, action.payload.record);
      })
      .addCase(updateAcademicEntityRecordStatus.rejected, (state, action) => {
        const bucket = ensureBucket(
          state,
          action.payload?.entityKey ?? action.meta.arg.entityKey,
        );
        bucket.mutationStatus = "failed";
        bucket.error =
          action.payload?.message ?? "Unable to update the record status.";
      })
      .addCase(deactivateAcademicEntityRecord.pending, (state, action) => {
        const bucket = ensureBucket(state, action.meta.arg.entityKey);
        bucket.mutationStatus = "loading";
        bucket.error = null;
      })
      .addCase(deactivateAcademicEntityRecord.fulfilled, (state, action) => {
        const bucket = ensureBucket(state, action.payload.entityKey);
        bucket.mutationStatus = "succeeded";
        syncRecord(bucket, action.payload.record);
      })
      .addCase(deactivateAcademicEntityRecord.rejected, (state, action) => {
        const bucket = ensureBucket(
          state,
          action.payload?.entityKey ?? action.meta.arg.entityKey,
        );
        bucket.mutationStatus = "failed";
        bucket.error =
          action.payload?.message ?? "Unable to deactivate the record.";
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addCase(clearSession, () => initialState);
  },
});

export const selectAcademicBucket = (state, entityKey) =>
  state.academics.byKey[entityKey] ?? emptyBucket;

export const {
  clearAcademicEntityError,
  clearAcademicOverviewErrors,
  clearSelectedAcademicRecord,
  setAcademicCalendarFilters,
  setAcademicFilters,
  setAcademicPage,
  setAcademicPageSize,
  setStudentAcademicFilters,
} = academicsSlice.actions;

export default academicsSlice.reducer;

