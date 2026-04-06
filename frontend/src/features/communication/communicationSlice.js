import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  defaultAnnouncementFilters,
  defaultNotificationFilters,
} from "../../constants/communication/communicationConstants";
import { communicationService } from "../../services/communication/communicationService";
import { getApiErrorMessage } from "../../utils/api";
import { clearSession, logout } from "../auth/authSlice";
import {
  applyPaginatedPayload,
  createCollectionState,
  createSummaryState,
  syncRecord,
} from "./communicationHelpers";

const initialState = {
  summary: createSummaryState(),
  announcements: createCollectionState(defaultAnnouncementFilters),
  notifications: createCollectionState(defaultNotificationFilters),
  targetOptions: {
    students: [],
    staff: [],
    studentsStatus: "idle",
    staffStatus: "idle",
    error: null,
  },
};

export const fetchCommunicationSummary = createAsyncThunk(
  "communication/fetchSummary",
  async (_, { rejectWithValue }) => {
    try {
      return await communicationService.getSummary();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the communication summary."),
      );
    }
  },
);

export const fetchAnnouncements = createAsyncThunk(
  "communication/fetchAnnouncements",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().communication.announcements;
      return await communicationService.getAnnouncements({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load announcements."),
      );
    }
  },
);

export const fetchAnnouncementById = createAsyncThunk(
  "communication/fetchAnnouncementById",
  async (announcementId, { rejectWithValue }) => {
    try {
      return await communicationService.getAnnouncementById(announcementId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the announcement."),
      );
    }
  },
);

export const createAnnouncementRecord = createAsyncThunk(
  "communication/createAnnouncement",
  async (payload, { rejectWithValue }) => {
    try {
      return await communicationService.createAnnouncement(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the announcement."),
      );
    }
  },
);

export const updateAnnouncementRecord = createAsyncThunk(
  "communication/updateAnnouncement",
  async ({ announcementId, payload }, { rejectWithValue }) => {
    try {
      return await communicationService.updateAnnouncement(announcementId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the announcement."),
      );
    }
  },
);

export const updateAnnouncementRecordStatus = createAsyncThunk(
  "communication/updateAnnouncementStatus",
  async ({ announcementId, payload }, { rejectWithValue }) => {
    try {
      return await communicationService.updateAnnouncementStatus(
        announcementId,
        payload,
      );
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the announcement status."),
      );
    }
  },
);

export const deactivateAnnouncementRecord = createAsyncThunk(
  "communication/deactivateAnnouncement",
  async (announcementId, { rejectWithValue }) => {
    try {
      return await communicationService.deactivateAnnouncement(announcementId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to archive the announcement."),
      );
    }
  },
);

export const fetchMyNotifications = createAsyncThunk(
  "communication/fetchMyNotifications",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().communication.notifications;
      return await communicationService.getMyNotifications({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load notifications."),
      );
    }
  },
);

export const markNotificationAsRead = createAsyncThunk(
  "communication/markNotificationAsRead",
  async (notificationId, { rejectWithValue }) => {
    try {
      return await communicationService.markNotificationAsRead(notificationId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to mark the notification as read."),
      );
    }
  },
);

export const markAllNotificationsAsRead = createAsyncThunk(
  "communication/markAllNotificationsAsRead",
  async (_, { rejectWithValue }) => {
    try {
      return await communicationService.markAllNotificationsAsRead();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to mark all notifications as read."),
      );
    }
  },
);

export const fetchCommunicationStudentTargets = createAsyncThunk(
  "communication/fetchStudentTargets",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await communicationService.getStudentTargets(params);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load student target options."),
      );
    }
  },
);

export const fetchCommunicationStaffTargets = createAsyncThunk(
  "communication/fetchStaffTargets",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await communicationService.getStaffTargets(params);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load staff target options."),
      );
    }
  },
);

const syncNotificationRecord = (bucket, record) => {
  const existingIndex = bucket.list.findIndex((item) => item.id === record.id);

  if (existingIndex >= 0) {
    bucket.list[existingIndex] = record;
  }
};

const syncSummaryNotification = (state, record) => {
  if (!state.summary.data) {
    return;
  }

  const previousRecent = state.summary.data.recentNotifications ?? [];
  const previousRecord = previousRecent.find((item) => item.id === record.id);
  state.summary.data.recentNotifications =
    previousRecent.map((item) =>
      item.id === record.id ? record : item,
    );
  state.summary.data.dashboardAlerts =
    state.summary.data.dashboardAlerts?.map((item) =>
      item.id === record.id ? record : item,
    ) ?? [];

  if (previousRecord && !previousRecord.isRead && record.isRead) {
    state.summary.data.unreadCount = Math.max(
      (state.summary.data.unreadCount ?? 0) - 1,
      0,
    );
  }
};

const communicationSlice = createSlice({
  name: "communication",
  initialState,
  reducers: {
    setAnnouncementFilters(state, action) {
      state.announcements.filters = {
        ...state.announcements.filters,
        ...action.payload,
      };
      state.announcements.pagination.page = 1;
    },
    setAnnouncementPage(state, action) {
      state.announcements.pagination.page = action.payload;
    },
    setAnnouncementPageSize(state, action) {
      state.announcements.pagination.limit = action.payload;
      state.announcements.pagination.page = 1;
    },
    clearSelectedAnnouncement(state) {
      state.announcements.selectedRecord = null;
      state.announcements.detailStatus = "idle";
      state.announcements.error = null;
    },
    setNotificationFilters(state, action) {
      state.notifications.filters = {
        ...state.notifications.filters,
        ...action.payload,
      };
      state.notifications.pagination.page = 1;
    },
    setNotificationPage(state, action) {
      state.notifications.pagination.page = action.payload;
    },
    setNotificationPageSize(state, action) {
      state.notifications.pagination.limit = action.payload;
      state.notifications.pagination.page = 1;
    },
    clearCommunicationError(state) {
      state.summary.error = null;
      state.announcements.error = null;
      state.notifications.error = null;
      state.targetOptions.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommunicationSummary.pending, (state) => {
        state.summary.status = "loading";
        state.summary.error = null;
      })
      .addCase(fetchCommunicationSummary.fulfilled, (state, action) => {
        state.summary.status = "succeeded";
        state.summary.data = action.payload;
      })
      .addCase(fetchCommunicationSummary.rejected, (state, action) => {
        state.summary.status = "failed";
        state.summary.error = action.payload;
      })
      .addCase(fetchAnnouncements.pending, (state) => {
        state.announcements.listStatus = "loading";
        state.announcements.error = null;
      })
      .addCase(fetchAnnouncements.fulfilled, (state, action) => {
        state.announcements.listStatus = "succeeded";
        applyPaginatedPayload(state.announcements, action.payload);
      })
      .addCase(fetchAnnouncements.rejected, (state, action) => {
        state.announcements.listStatus = "failed";
        state.announcements.error = action.payload;
      })
      .addCase(fetchAnnouncementById.pending, (state) => {
        state.announcements.detailStatus = "loading";
        state.announcements.error = null;
      })
      .addCase(fetchAnnouncementById.fulfilled, (state, action) => {
        state.announcements.detailStatus = "succeeded";
        state.announcements.selectedRecord = action.payload;
      })
      .addCase(fetchAnnouncementById.rejected, (state, action) => {
        state.announcements.detailStatus = "failed";
        state.announcements.error = action.payload;
      })
      .addCase(createAnnouncementRecord.pending, (state) => {
        state.announcements.mutationStatus = "loading";
        state.announcements.error = null;
      })
      .addCase(createAnnouncementRecord.fulfilled, (state, action) => {
        state.announcements.mutationStatus = "succeeded";
        syncRecord(state.announcements, action.payload);
        state.announcements.selectedRecord = action.payload;
      })
      .addCase(createAnnouncementRecord.rejected, (state, action) => {
        state.announcements.mutationStatus = "failed";
        state.announcements.error = action.payload;
      })
      .addCase(updateAnnouncementRecord.pending, (state) => {
        state.announcements.mutationStatus = "loading";
        state.announcements.error = null;
      })
      .addCase(updateAnnouncementRecord.fulfilled, (state, action) => {
        state.announcements.mutationStatus = "succeeded";
        syncRecord(state.announcements, action.payload);
        state.announcements.selectedRecord = action.payload;
      })
      .addCase(updateAnnouncementRecord.rejected, (state, action) => {
        state.announcements.mutationStatus = "failed";
        state.announcements.error = action.payload;
      })
      .addCase(updateAnnouncementRecordStatus.pending, (state) => {
        state.announcements.mutationStatus = "loading";
        state.announcements.error = null;
      })
      .addCase(updateAnnouncementRecordStatus.fulfilled, (state, action) => {
        state.announcements.mutationStatus = "succeeded";
        syncRecord(state.announcements, action.payload);
        state.announcements.selectedRecord = action.payload;
      })
      .addCase(updateAnnouncementRecordStatus.rejected, (state, action) => {
        state.announcements.mutationStatus = "failed";
        state.announcements.error = action.payload;
      })
      .addCase(deactivateAnnouncementRecord.pending, (state) => {
        state.announcements.mutationStatus = "loading";
        state.announcements.error = null;
      })
      .addCase(deactivateAnnouncementRecord.fulfilled, (state, action) => {
        state.announcements.mutationStatus = "succeeded";
        syncRecord(state.announcements, action.payload);
        state.announcements.selectedRecord = action.payload;
      })
      .addCase(deactivateAnnouncementRecord.rejected, (state, action) => {
        state.announcements.mutationStatus = "failed";
        state.announcements.error = action.payload;
      })
      .addCase(fetchMyNotifications.pending, (state) => {
        state.notifications.listStatus = "loading";
        state.notifications.error = null;
      })
      .addCase(fetchMyNotifications.fulfilled, (state, action) => {
        state.notifications.listStatus = "succeeded";
        applyPaginatedPayload(state.notifications, action.payload);
      })
      .addCase(fetchMyNotifications.rejected, (state, action) => {
        state.notifications.listStatus = "failed";
        state.notifications.error = action.payload;
      })
      .addCase(markNotificationAsRead.pending, (state) => {
        state.notifications.mutationStatus = "loading";
        state.notifications.error = null;
      })
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        state.notifications.mutationStatus = "succeeded";
        syncNotificationRecord(state.notifications, action.payload);
        syncSummaryNotification(state, action.payload);
      })
      .addCase(markNotificationAsRead.rejected, (state, action) => {
        state.notifications.mutationStatus = "failed";
        state.notifications.error = action.payload;
      })
      .addCase(markAllNotificationsAsRead.pending, (state) => {
        state.notifications.mutationStatus = "loading";
        state.notifications.error = null;
      })
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.notifications.mutationStatus = "succeeded";
        state.notifications.list = state.notifications.list.map((item) => ({
          ...item,
          isRead: true,
        }));
        if (state.summary.data) {
          state.summary.data.unreadCount = 0;
          state.summary.data.recentNotifications =
            state.summary.data.recentNotifications?.map((item) => ({
              ...item,
              isRead: true,
            })) ?? [];
          state.summary.data.dashboardAlerts =
            state.summary.data.dashboardAlerts?.map((item) => ({
              ...item,
              isRead: true,
            })) ?? [];
        }
      })
      .addCase(markAllNotificationsAsRead.rejected, (state, action) => {
        state.notifications.mutationStatus = "failed";
        state.notifications.error = action.payload;
      })
      .addCase(fetchCommunicationStudentTargets.pending, (state) => {
        state.targetOptions.studentsStatus = "loading";
        state.targetOptions.error = null;
      })
      .addCase(fetchCommunicationStudentTargets.fulfilled, (state, action) => {
        state.targetOptions.studentsStatus = "succeeded";
        state.targetOptions.students = action.payload;
      })
      .addCase(fetchCommunicationStudentTargets.rejected, (state, action) => {
        state.targetOptions.studentsStatus = "failed";
        state.targetOptions.error = action.payload;
      })
      .addCase(fetchCommunicationStaffTargets.pending, (state) => {
        state.targetOptions.staffStatus = "loading";
        state.targetOptions.error = null;
      })
      .addCase(fetchCommunicationStaffTargets.fulfilled, (state, action) => {
        state.targetOptions.staffStatus = "succeeded";
        state.targetOptions.staff = action.payload;
      })
      .addCase(fetchCommunicationStaffTargets.rejected, (state, action) => {
        state.targetOptions.staffStatus = "failed";
        state.targetOptions.error = action.payload;
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addCase(clearSession, () => initialState);
  },
});

export const {
  clearCommunicationError,
  clearSelectedAnnouncement,
  setAnnouncementFilters,
  setAnnouncementPage,
  setAnnouncementPageSize,
  setNotificationFilters,
  setNotificationPage,
  setNotificationPageSize,
} = communicationSlice.actions;

export default communicationSlice.reducer;
