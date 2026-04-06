import { apiClient } from "../http/apiClient";

export const settingsService = {
  // App settings
  getAppSettings: async () => {
    const response = await apiClient.get("/settings/app");
    return response;
  },

  updateAppSettings: async (settingsData) => {
    const response = await apiClient.put("/settings/app", settingsData);
    return response;
  },

  // Academic year
  getCurrentAcademicYear: async () => {
    const response = await apiClient.get("/settings/academic-year/current");
    return response;
  },

  setCurrentAcademicYear: async (academicYearId) => {
    const response = await apiClient.put("/settings/academic-year/current", {
      academicYearId,
    });
    return response;
  },

  // Profile management
  getProfile: async () => {
    const response = await apiClient.get("/settings/profile");
    return response;
  },

  updateProfile: async (profileData) => {
    const response = await apiClient.put("/settings/profile", profileData);
    return response;
  },

  // Password management
  changePassword: async (passwordData) => {
    const response = await apiClient.put("/settings/password", passwordData);
    return response;
  },

  // Audit logs
  getAuditLogs: async (filters = {}) => {
    const response = await apiClient.get("/settings/audit", {
      params: filters,
    });
    return response;
  },
};