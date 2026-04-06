import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { dashboardService } from "../../services/dashboard/dashboardService";
import { getApiErrorMessage } from "../../utils/api";
import { clearSession, logout } from "../auth/authSlice";

const initialState = {
  overview: null,
  status: "idle",
  error: null,
};

export const fetchDashboardOverview = createAsyncThunk(
  "dashboard/fetchOverview",
  async (_, { rejectWithValue }) => {
    try {
      return await dashboardService.getOverview();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the dashboard overview."),
      );
    }
  },
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardOverview.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchDashboardOverview.fulfilled, (state, action) => {
        state.overview = action.payload;
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(fetchDashboardOverview.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addCase(clearSession, () => initialState);
  },
});

export default dashboardSlice.reducer;
