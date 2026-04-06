import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { staffService } from "../../services/staff/staffService";
import { getApiErrorMessage } from "../../utils/api";
import { clearSession, logout } from "../auth/authSlice";

const initialState = {
  list: [],
  selectedStaff: null,
  selfProfile: null,
  listStatus: "idle",
  detailStatus: "idle",
  mutationStatus: "idle",
  error: null,
  filters: {
    search: "",
    status: "active",
    department: "",
    designation: "",
  },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
};

const syncStaffRecord = (state, staff) => {
  if (!staff) {
    return;
  }

  const existingIndex = state.list.findIndex((item) => item.id === staff.id);

  if (existingIndex >= 0) {
    state.list[existingIndex] = staff;
  }

  if (state.selectedStaff?.id === staff.id) {
    state.selectedStaff = staff;
  }

  if (state.selfProfile?.id === staff.id) {
    state.selfProfile = staff;
  }
};

export const fetchStaff = createAsyncThunk(
  "staff/fetchStaff",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().staff;
      return await staffService.getStaff({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Unable to load staff."));
    }
  },
);

export const fetchStaffById = createAsyncThunk(
  "staff/fetchStaffById",
  async (staffId, { rejectWithValue }) => {
    try {
      return await staffService.getStaffById(staffId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the staff profile."),
      );
    }
  },
);

export const fetchMyStaffProfile = createAsyncThunk(
  "staff/fetchMyStaffProfile",
  async (_, { rejectWithValue }) => {
    try {
      return await staffService.getMyStaffProfile();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load your staff profile."),
      );
    }
  },
);

export const createStaffRecord = createAsyncThunk(
  "staff/createStaff",
  async (payload, { rejectWithValue }) => {
    try {
      return await staffService.createStaff(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the staff record."),
      );
    }
  },
);

export const updateStaffRecord = createAsyncThunk(
  "staff/updateStaff",
  async ({ staffId, payload }, { rejectWithValue }) => {
    try {
      return await staffService.updateStaff(staffId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the staff record."),
      );
    }
  },
);

export const updateStaffRecordStatus = createAsyncThunk(
  "staff/updateStaffStatus",
  async ({ staffId, payload }, { rejectWithValue }) => {
    try {
      return await staffService.updateStaffStatus(staffId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the staff status."),
      );
    }
  },
);

export const deactivateStaffRecord = createAsyncThunk(
  "staff/deactivateStaff",
  async (staffId, { rejectWithValue }) => {
    try {
      return await staffService.deactivateStaff(staffId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to deactivate the staff member."),
      );
    }
  },
);

const staffSlice = createSlice({
  name: "staff",
  initialState,
  reducers: {
    setStaffFilters(state, action) {
      state.filters = {
        ...state.filters,
        ...action.payload,
      };
      state.pagination.page = 1;
    },
    setStaffPage(state, action) {
      state.pagination.page = action.payload;
    },
    setStaffPageSize(state, action) {
      state.pagination.limit = action.payload;
      state.pagination.page = 1;
    },
    clearSelectedStaff(state) {
      state.selectedStaff = null;
      state.detailStatus = "idle";
      state.error = null;
    },
    clearStaffError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStaff.pending, (state) => {
        state.listStatus = "loading";
        state.error = null;
      })
      .addCase(fetchStaff.fulfilled, (state, action) => {
        state.list = action.payload.staff;
        state.pagination = {
          ...state.pagination,
          page: action.payload.meta.page,
          limit: action.payload.meta.limit,
          total: action.payload.meta.total,
          totalPages: action.payload.meta.totalPages,
        };
        state.listStatus = "succeeded";
      })
      .addCase(fetchStaff.rejected, (state, action) => {
        state.listStatus = "failed";
        state.error = action.payload;
      })
      .addCase(fetchStaffById.pending, (state) => {
        state.detailStatus = "loading";
        state.error = null;
      })
      .addCase(fetchStaffById.fulfilled, (state, action) => {
        state.selectedStaff = action.payload;
        state.detailStatus = "succeeded";
      })
      .addCase(fetchStaffById.rejected, (state, action) => {
        state.detailStatus = "failed";
        state.error = action.payload;
      })
      .addCase(fetchMyStaffProfile.pending, (state) => {
        state.detailStatus = "loading";
        state.error = null;
      })
      .addCase(fetchMyStaffProfile.fulfilled, (state, action) => {
        state.selfProfile = action.payload;
        state.detailStatus = "succeeded";
      })
      .addCase(fetchMyStaffProfile.rejected, (state, action) => {
        state.detailStatus = "failed";
        state.error = action.payload;
      })
      .addCase(createStaffRecord.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(createStaffRecord.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        state.selectedStaff = action.payload;
        state.list = [action.payload, ...state.list];
        state.pagination.total += 1;
        state.pagination.totalPages = Math.max(
          Math.ceil(state.pagination.total / state.pagination.limit),
          1,
        );
      })
      .addCase(createStaffRecord.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(updateStaffRecord.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(updateStaffRecord.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        syncStaffRecord(state, action.payload);
      })
      .addCase(updateStaffRecord.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(updateStaffRecordStatus.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(updateStaffRecordStatus.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        syncStaffRecord(state, action.payload);
      })
      .addCase(updateStaffRecordStatus.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(deactivateStaffRecord.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(deactivateStaffRecord.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        syncStaffRecord(state, action.payload);
      })
      .addCase(deactivateStaffRecord.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addCase(clearSession, () => initialState);
  },
});

export const {
  clearSelectedStaff,
  clearStaffError,
  setStaffFilters,
  setStaffPage,
  setStaffPageSize,
} = staffSlice.actions;

export default staffSlice.reducer;
