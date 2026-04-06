import { apiClient } from "../http/apiClient";

export const communicationService = {
  getSummary: async () => {
    const { data } = await apiClient.get("/communication/summary");
    return data.data;
  },
  getAnnouncements: async (params) => {
    const { data } = await apiClient.get("/communication/announcements", {
      params,
    });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getAnnouncementById: async (announcementId) => {
    const { data } = await apiClient.get(
      `/communication/announcements/${announcementId}`,
    );
    return data.data;
  },
  createAnnouncement: async (payload) => {
    const { data } = await apiClient.post("/communication/announcements", payload);
    return data.data;
  },
  updateAnnouncement: async (announcementId, payload) => {
    const { data } = await apiClient.put(
      `/communication/announcements/${announcementId}`,
      payload,
    );
    return data.data;
  },
  updateAnnouncementStatus: async (announcementId, payload) => {
    const { data } = await apiClient.patch(
      `/communication/announcements/${announcementId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateAnnouncement: async (announcementId) => {
    const { data } = await apiClient.delete(
      `/communication/announcements/${announcementId}`,
    );
    return data.data;
  },
  getMyNotifications: async (params) => {
    const { data } = await apiClient.get("/communication/notifications/me", {
      params,
    });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  markNotificationAsRead: async (notificationId) => {
    const { data } = await apiClient.patch(
      `/communication/notifications/me/${notificationId}/read`,
    );
    return data.data;
  },
  markAllNotificationsAsRead: async () => {
    const { data } = await apiClient.patch("/communication/notifications/me/read-all");
    return data.data;
  },
  getStudentTargets: async (params) => {
    const { data } = await apiClient.get("/communication/options/students", {
      params,
    });
    return data.data;
  },
  getStaffTargets: async (params) => {
    const { data } = await apiClient.get("/communication/options/staff", {
      params,
    });
    return data.data;
  },
};
