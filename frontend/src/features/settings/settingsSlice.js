import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { settingsService } from "../../services/settings/settingsService";

// Async thunks for app settings
export const fetchAppSettings = createAsyncThunk(
  "settings/fetchAppSettings",
  async (_, { rejectWithValue }) => {
    try {
      const response = await settingsService.getAppSettings();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch app settings");
    }
  }
);

export const updateAppSettings = createAsyncThunk(
  "settings/updateAppSettings",
  async (settingsData, { rejectWithValue }) => {
    try {
      const response = await settingsService.updateAppSettings(settingsData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to update app settings");
    }
  }
);

// Async thunks for academic year
export const fetchCurrentAcademicYear = createAsyncThunk(
  "settings/fetchCurrentAcademicYear",
  async (_, { rejectWithValue }) => {
    try {
      const response = await settingsService.getCurrentAcademicYear();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch current academic year");
    }
  }
);

export const setCurrentAcademicYear = createAsyncThunk(
  "settings/setCurrentAcademicYear",
  async (academicYearId, { rejectWithValue }) => {
    try {
      const response = await settingsService.setCurrentAcademicYear(academicYearId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to set current academic year");
    }
  }
);

// Async thunks for user profile
export const fetchProfile = createAsyncThunk(
  "settings/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await settingsService.getProfile();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch profile");
    }
  }
);

export const updateProfile = createAsyncThunk(
  "settings/updateProfile",
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await settingsService.updateProfile(profileData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to update profile");
    }
  }
);

// Async thunks for password change
export const changePassword = createAsyncThunk(
  "settings/changePassword",
  async (passwordData, { rejectWithValue }) => {
    try {
      const response = await settingsService.changePassword(passwordData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to change password");
    }
  }
);

// Async thunks for audit logs
export const fetchAuditLogs = createAsyncThunk(
  "settings/fetchAuditLogs",
  async (filters, { rejectWithValue }) => {
    try {
      const response = await settingsService.getAuditLogs(filters);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch audit logs");
    }
  }
);

const initialState = {
  appSettings: {
    settings: null,
    status: "idle",
    error: null,
  },
  academicYear: {
    currentAcademicYear: null,
    status: "idle",
    error: null,
  },
  userProfile: {
    profile: null,
    status: "idle",
    error: null,
  },
  passwordChange: {
    status: "idle",
    error: null,
    success: false,
  },
  auditLogs: {
    logs: null,
    pagination: null,
    status: "idle",
    error: null,
  },
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    clearPasswordChangeState: (state) => {
      state.passwordChange = {
        status: "idle",
        error: null,
        success: false,
      };
    },
    clearSettingsErrors: (state) => {
      state.appSettings.error = null;
      state.academicYear.error = null;
      state.userProfile.error = null;
      state.passwordChange.error = null;
      state.auditLogs.error = null;
    },
  },
  extraReducers: (builder) => {
    // App settings
    builder
      .addCase(fetchAppSettings.pending, (state) => {
        state.appSettings.status = "loading";
        state.appSettings.error = null;
      })
      .addCase(fetchAppSettings.fulfilled, (state, action) => {
        state.appSettings.status = "succeeded";
        state.appSettings.settings = action.payload.settings;
        state.appSettings.error = null;
      })
      .addCase(fetchAppSettings.rejected, (state, action) => {
        state.appSettings.status = "failed";
        state.appSettings.error = action.payload;
      })
      .addCase(updateAppSettings.pending, (state) => {
        state.appSettings.status = "loading";
        state.appSettings.error = null;
      })
      .addCase(updateAppSettings.fulfilled, (state, action) => {
        state.appSettings.status = "succeeded";
        state.appSettings.settings = action.payload.settings;
        state.appSettings.error = null;
      })
      .addCase(updateAppSettings.rejected, (state, action) => {
        state.appSettings.status = "failed";
        state.appSettings.error = action.payload;
      });

    // Academic year
    builder
      .addCase(fetchCurrentAcademicYear.pending, (state) => {
        state.academicYear.status = "loading";
        state.academicYear.error = null;
      })
      .addCase(fetchCurrentAcademicYear.fulfilled, (state, action) => {
        state.academicYear.status = "succeeded";
        state.academicYear.currentAcademicYear = action.payload.currentAcademicYear;
        state.academicYear.error = null;
      })
      .addCase(fetchCurrentAcademicYear.rejected, (state, action) => {
        state.academicYear.status = "failed";
        state.academicYear.error = action.payload;
      })
      .addCase(setCurrentAcademicYear.pending, (state) => {
        state.academicYear.status = "loading";
        state.academicYear.error = null;
      })
      .addCase(setCurrentAcademicYear.fulfilled, (state, action) => {
        state.academicYear.status = "succeeded";
        state.academicYear.currentAcademicYear = action.payload.currentAcademicYear;
        state.academicYear.error = null;
      })
      .addCase(setCurrentAcademicYear.rejected, (state, action) => {
        state.academicYear.status = "failed";
        state.academicYear.error = action.payload;
      });

    // User profile
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.userProfile.status = "loading";
        state.userProfile.error = null;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.userProfile.status = "succeeded";
        state.userProfile.profile = action.payload.profile;
        state.userProfile.error = null;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.userProfile.status = "failed";
        state.userProfile.error = action.payload;
      })
      .addCase(updateProfile.pending, (state) => {
        state.userProfile.status = "loading";
        state.userProfile.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.userProfile.status = "succeeded";
        state.userProfile.profile = action.payload.profile;
        state.userProfile.error = null;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.userProfile.status = "failed";
        state.userProfile.error = action.payload;
      });

    // Password change
    builder
      .addCase(changePassword.pending, (state) => {
        state.passwordChange.status = "loading";
        state.passwordChange.error = null;
        state.passwordChange.success = false;
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.passwordChange.status = "succeeded";
        state.passwordChange.error = null;
        state.passwordChange.success = true;
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.passwordChange.status = "failed";
        state.passwordChange.error = action.payload;
        state.passwordChange.success = false;
      });

    // Audit logs
    builder
      .addCase(fetchAuditLogs.pending, (state) => {
        state.auditLogs.status = "loading";
        state.auditLogs.error = null;
      })
      .addCase(fetchAuditLogs.fulfilled, (state, action) => {
        state.auditLogs.status = "succeeded";
        state.auditLogs.logs = action.payload.logs;
        state.auditLogs.pagination = action.payload.pagination;
        state.auditLogs.error = null;
      })
      .addCase(fetchAuditLogs.rejected, (state, action) => {
        state.auditLogs.status = "failed";
        state.auditLogs.error = action.payload;
      });
  },
});

export const { clearPasswordChangeState, clearSettingsErrors } = settingsSlice.actions;
export default settingsSlice.reducer;