import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { schoolProfileService } from "../../services/schoolProfile/schoolProfileService";
import { getApiErrorMessage } from "../../utils/api";
import { clearSession, logout } from "../auth/authSlice";

const initialState = {
  profile: null,
  detailStatus: "idle",
  mutationStatus: "idle",
  error: null,
};

export const fetchSchoolProfile = createAsyncThunk(
  "schoolProfile/fetchSchoolProfile",
  async (_, { rejectWithValue }) => {
    try {
      return await schoolProfileService.getSchoolProfile();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the school profile."),
      );
    }
  },
);

export const createSchoolProfileRecord = createAsyncThunk(
  "schoolProfile/createSchoolProfile",
  async (payload, { rejectWithValue }) => {
    try {
      return await schoolProfileService.createSchoolProfile(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the school profile."),
      );
    }
  },
);

export const updateSchoolProfileRecord = createAsyncThunk(
  "schoolProfile/updateSchoolProfile",
  async ({ schoolProfileId, payload }, { rejectWithValue }) => {
    try {
      return await schoolProfileService.updateSchoolProfile(
        schoolProfileId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the school profile."),
      );
    }
  },
);

export const updateSchoolProfileRecordStatus = createAsyncThunk(
  "schoolProfile/updateSchoolProfileStatus",
  async ({ schoolProfileId, payload }, { rejectWithValue }) => {
    try {
      return await schoolProfileService.updateSchoolProfileStatus(
        schoolProfileId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the school profile status."),
      );
    }
  },
);

export const deactivateSchoolProfileRecord = createAsyncThunk(
  "schoolProfile/deactivateSchoolProfile",
  async (schoolProfileId, { rejectWithValue }) => {
    try {
      return await schoolProfileService.deactivateSchoolProfile(schoolProfileId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to deactivate the school profile."),
      );
    }
  },
);

const schoolProfileSlice = createSlice({
  name: "schoolProfile",
  initialState,
  reducers: {
    clearSchoolProfileError(state) {
      state.error = null;
    },
    clearSchoolProfileState() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSchoolProfile.pending, (state) => {
        state.detailStatus = "loading";
        state.error = null;
      })
      .addCase(fetchSchoolProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
        state.detailStatus = "succeeded";
      })
      .addCase(fetchSchoolProfile.rejected, (state, action) => {
        state.detailStatus = "failed";
        state.error = action.payload;
      })
      .addCase(createSchoolProfileRecord.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(createSchoolProfileRecord.fulfilled, (state, action) => {
        state.profile = action.payload;
        state.mutationStatus = "succeeded";
      })
      .addCase(createSchoolProfileRecord.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(updateSchoolProfileRecord.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(updateSchoolProfileRecord.fulfilled, (state, action) => {
        state.profile = action.payload;
        state.mutationStatus = "succeeded";
      })
      .addCase(updateSchoolProfileRecord.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(updateSchoolProfileRecordStatus.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(updateSchoolProfileRecordStatus.fulfilled, (state, action) => {
        state.profile = action.payload;
        state.mutationStatus = "succeeded";
      })
      .addCase(updateSchoolProfileRecordStatus.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(deactivateSchoolProfileRecord.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(deactivateSchoolProfileRecord.fulfilled, (state, action) => {
        state.profile = action.payload;
        state.mutationStatus = "succeeded";
      })
      .addCase(deactivateSchoolProfileRecord.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addCase(clearSession, () => initialState);
  },
});

export const {
  clearSchoolProfileError,
  clearSchoolProfileState,
} = schoolProfileSlice.actions;

export default schoolProfileSlice.reducer;
