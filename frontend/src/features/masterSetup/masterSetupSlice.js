import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { masterSetupService } from "../../services/masterSetup/masterSetupService";
import { getApiErrorMessage } from "../../utils/api";
import { clearSession, logout } from "../auth/authSlice";
import { defaultMasterFilters } from "./masterSetupHelpers";

const createInitialBucket = () => ({
  list: [],
  selectedRecord: null,
  listStatus: "idle",
  detailStatus: "idle",
  mutationStatus: "idle",
  error: null,
  filters: { ...defaultMasterFilters },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
});

const emptyBucket = createInitialBucket();

const initialState = {
  byKey: {},
};

const ensureBucket = (state, masterKey) => {
  if (!state.byKey[masterKey]) {
    state.byKey[masterKey] = createInitialBucket();
  }

  return state.byKey[masterKey];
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

export const fetchMasterRecords = createAsyncThunk(
  "masterSetup/fetchRecords",
  async (masterKey, { getState, rejectWithValue }) => {
    try {
      const bucket = getState().masterSetup.byKey[masterKey] ?? emptyBucket;
      const response = await masterSetupService.getRecords(masterKey, {
        ...bucket.filters,
        page: bucket.pagination.page,
        limit: bucket.pagination.limit,
      });

      return {
        masterKey,
        ...response,
      };
    } catch (error) {
      return rejectWithValue({
        masterKey,
        message: getApiErrorMessage(
          error,
          "Unable to load the master setup records.",
        ),
      });
    }
  },
);

export const fetchMasterRecordById = createAsyncThunk(
  "masterSetup/fetchRecordById",
  async ({ masterKey, recordId }, { rejectWithValue }) => {
    try {
      const record = await masterSetupService.getRecordById(masterKey, recordId);

      return {
        masterKey,
        record,
      };
    } catch (error) {
      return rejectWithValue({
        masterKey,
        message: getApiErrorMessage(error, "Unable to load the selected record."),
      });
    }
  },
);

export const createMasterRecord = createAsyncThunk(
  "masterSetup/createRecord",
  async ({ masterKey, payload }, { rejectWithValue }) => {
    try {
      const record = await masterSetupService.createRecord(masterKey, payload);

      return {
        masterKey,
        record,
      };
    } catch (error) {
      return rejectWithValue({
        masterKey,
        message: getApiErrorMessage(error, "Unable to create the record."),
      });
    }
  },
);

export const updateMasterRecord = createAsyncThunk(
  "masterSetup/updateRecord",
  async ({ masterKey, recordId, payload }, { rejectWithValue }) => {
    try {
      const record = await masterSetupService.updateRecord(
        masterKey,
        recordId,
        payload,
      );

      return {
        masterKey,
        record,
      };
    } catch (error) {
      return rejectWithValue({
        masterKey,
        message: getApiErrorMessage(error, "Unable to update the record."),
      });
    }
  },
);

export const updateMasterRecordStatus = createAsyncThunk(
  "masterSetup/updateRecordStatus",
  async ({ masterKey, recordId, payload }, { rejectWithValue }) => {
    try {
      const record = await masterSetupService.updateRecordStatus(
        masterKey,
        recordId,
        payload,
      );

      return {
        masterKey,
        record,
      };
    } catch (error) {
      return rejectWithValue({
        masterKey,
        message: getApiErrorMessage(error, "Unable to update the record status."),
      });
    }
  },
);

export const deactivateMasterRecord = createAsyncThunk(
  "masterSetup/deactivateRecord",
  async ({ masterKey, recordId }, { rejectWithValue }) => {
    try {
      const record = await masterSetupService.deactivateRecord(masterKey, recordId);

      return {
        masterKey,
        record,
      };
    } catch (error) {
      return rejectWithValue({
        masterKey,
        message: getApiErrorMessage(error, "Unable to deactivate the record."),
      });
    }
  },
);

const masterSetupSlice = createSlice({
  name: "masterSetup",
  initialState,
  reducers: {
    setMasterFilters(state, action) {
      const { masterKey, filters } = action.payload;
      const bucket = ensureBucket(state, masterKey);

      bucket.filters = {
        ...bucket.filters,
        ...filters,
      };
      bucket.pagination.page = 1;
    },
    setMasterPage(state, action) {
      const { masterKey, page } = action.payload;
      const bucket = ensureBucket(state, masterKey);
      bucket.pagination.page = page;
    },
    setMasterPageSize(state, action) {
      const { masterKey, limit } = action.payload;
      const bucket = ensureBucket(state, masterKey);
      bucket.pagination.limit = limit;
      bucket.pagination.page = 1;
    },
    clearSelectedMasterRecord(state, action) {
      const bucket = ensureBucket(state, action.payload);
      bucket.selectedRecord = null;
      bucket.detailStatus = "idle";
      bucket.error = null;
    },
    clearMasterError(state, action) {
      const bucket = ensureBucket(state, action.payload);
      bucket.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMasterRecords.pending, (state, action) => {
        const bucket = ensureBucket(state, action.meta.arg);
        bucket.listStatus = "loading";
        bucket.error = null;
      })
      .addCase(fetchMasterRecords.fulfilled, (state, action) => {
        const bucket = ensureBucket(state, action.payload.masterKey);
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
      .addCase(fetchMasterRecords.rejected, (state, action) => {
        const bucket = ensureBucket(state, action.payload?.masterKey ?? action.meta.arg);
        bucket.listStatus = "failed";
        bucket.error = action.payload?.message ?? "Unable to load records.";
      })
      .addCase(fetchMasterRecordById.pending, (state, action) => {
        const bucket = ensureBucket(state, action.meta.arg.masterKey);
        bucket.detailStatus = "loading";
        bucket.error = null;
      })
      .addCase(fetchMasterRecordById.fulfilled, (state, action) => {
        const bucket = ensureBucket(state, action.payload.masterKey);
        bucket.selectedRecord = action.payload.record;
        bucket.detailStatus = "succeeded";
        bucket.error = null;
      })
      .addCase(fetchMasterRecordById.rejected, (state, action) => {
        const bucket = ensureBucket(
          state,
          action.payload?.masterKey ?? action.meta.arg.masterKey,
        );
        bucket.detailStatus = "failed";
        bucket.error = action.payload?.message ?? "Unable to load the record.";
      })
      .addCase(createMasterRecord.pending, (state, action) => {
        const bucket = ensureBucket(state, action.meta.arg.masterKey);
        bucket.mutationStatus = "loading";
        bucket.error = null;
      })
      .addCase(createMasterRecord.fulfilled, (state, action) => {
        const bucket = ensureBucket(state, action.payload.masterKey);
        bucket.mutationStatus = "succeeded";
        bucket.selectedRecord = action.payload.record;
        bucket.list = [action.payload.record, ...bucket.list];
        bucket.pagination.total += 1;
        bucket.pagination.totalPages = Math.max(
          Math.ceil(bucket.pagination.total / bucket.pagination.limit),
          1,
        );
      })
      .addCase(createMasterRecord.rejected, (state, action) => {
        const bucket = ensureBucket(
          state,
          action.payload?.masterKey ?? action.meta.arg.masterKey,
        );
        bucket.mutationStatus = "failed";
        bucket.error = action.payload?.message ?? "Unable to create the record.";
      })
      .addCase(updateMasterRecord.pending, (state, action) => {
        const bucket = ensureBucket(state, action.meta.arg.masterKey);
        bucket.mutationStatus = "loading";
        bucket.error = null;
      })
      .addCase(updateMasterRecord.fulfilled, (state, action) => {
        const bucket = ensureBucket(state, action.payload.masterKey);
        bucket.mutationStatus = "succeeded";
        syncRecord(bucket, action.payload.record);
      })
      .addCase(updateMasterRecord.rejected, (state, action) => {
        const bucket = ensureBucket(
          state,
          action.payload?.masterKey ?? action.meta.arg.masterKey,
        );
        bucket.mutationStatus = "failed";
        bucket.error = action.payload?.message ?? "Unable to update the record.";
      })
      .addCase(updateMasterRecordStatus.pending, (state, action) => {
        const bucket = ensureBucket(state, action.meta.arg.masterKey);
        bucket.mutationStatus = "loading";
        bucket.error = null;
      })
      .addCase(updateMasterRecordStatus.fulfilled, (state, action) => {
        const bucket = ensureBucket(state, action.payload.masterKey);
        bucket.mutationStatus = "succeeded";
        syncRecord(bucket, action.payload.record);
      })
      .addCase(updateMasterRecordStatus.rejected, (state, action) => {
        const bucket = ensureBucket(
          state,
          action.payload?.masterKey ?? action.meta.arg.masterKey,
        );
        bucket.mutationStatus = "failed";
        bucket.error =
          action.payload?.message ?? "Unable to update the record status.";
      })
      .addCase(deactivateMasterRecord.pending, (state, action) => {
        const bucket = ensureBucket(state, action.meta.arg.masterKey);
        bucket.mutationStatus = "loading";
        bucket.error = null;
      })
      .addCase(deactivateMasterRecord.fulfilled, (state, action) => {
        const bucket = ensureBucket(state, action.payload.masterKey);
        bucket.mutationStatus = "succeeded";
        syncRecord(bucket, action.payload.record);
      })
      .addCase(deactivateMasterRecord.rejected, (state, action) => {
        const bucket = ensureBucket(
          state,
          action.payload?.masterKey ?? action.meta.arg.masterKey,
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

export const selectMasterSetupBucket = (state, masterKey) =>
  state.masterSetup.byKey[masterKey] ?? emptyBucket;

export const {
  clearMasterError,
  clearSelectedMasterRecord,
  setMasterFilters,
  setMasterPage,
  setMasterPageSize,
} = masterSetupSlice.actions;

export default masterSetupSlice.reducer;
