import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  clearAccessToken,
  setAccessToken,
} from "../../services/http/apiClient";
import { authService } from "../../services/auth/authService";
import { getApiErrorMessage } from "../../utils/api";

const initialState = {
  user: null,
  accessToken: null,
  status: "idle",
  error: null,
  isInitialized: false,
};

const applySession = (state, payload) => {
  state.user = payload.user;
  state.accessToken = payload.accessToken;
  state.status = "succeeded";
  state.error = null;
  state.isInitialized = true;
};

const clearState = (state) => {
  state.user = null;
  state.accessToken = null;
  state.status = "idle";
  state.error = null;
  state.isInitialized = true;
};

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const session = await authService.login(credentials);
      setAccessToken(session.accessToken);
      const user = await authService.getCurrentUser();
      return {
        accessToken: session.accessToken,
        user,
      };
    } catch (error) {
      clearAccessToken();
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to sign in right now."),
      );
    }
  },
);

export const bootstrapSession = createAsyncThunk(
  "auth/bootstrapSession",
  async (_, { rejectWithValue }) => {
    try {
      const session = await authService.refreshSession();
      setAccessToken(session.accessToken);
      const user = await authService.getCurrentUser();
      return {
        accessToken: session.accessToken,
        user,
      };
    } catch (error) {
      clearAccessToken();
      return rejectWithValue(
        getApiErrorMessage(error, "No active session available."),
      );
    }
  },
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
      clearAccessToken();
      return true;
    } catch (error) {
      clearAccessToken();
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to sign out cleanly."),
      );
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    clearSession(state) {
      clearState(state);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        applySession(state, action.payload);
      })
      .addCase(login.rejected, (state, action) => {
        state.user = null;
        state.accessToken = null;
        state.status = "failed";
        state.error = action.payload;
        state.isInitialized = true;
      })
      .addCase(bootstrapSession.pending, (state) => {
        state.status = "loading";
      })
      .addCase(bootstrapSession.fulfilled, (state, action) => {
        applySession(state, action.payload);
      })
      .addCase(bootstrapSession.rejected, (state) => {
        clearState(state);
      })
      .addCase(logout.fulfilled, (state) => {
        clearState(state);
      })
      .addCase(logout.rejected, (state) => {
        clearState(state);
      });
  },
});

export const { clearAuthError, clearSession } = authSlice.actions;

export default authSlice.reducer;
