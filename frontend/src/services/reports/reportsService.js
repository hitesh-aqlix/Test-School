import { apiClient } from "../http/apiClient";

export const reportsService = {
  getStudentReport: async (filters = {}) => {
    const response = await apiClient.get("/reports/students", {
      params: filters,
    });
    return response.data.data;
  },

  getStaffReport: async (filters = {}) => {
    const response = await apiClient.get("/reports/staff", {
      params: filters,
    });
    return response.data.data;
  },

  getAttendanceReport: async (filters = {}) => {
    const response = await apiClient.get("/reports/attendance", {
      params: filters,
    });
    return response.data.data;
  },

  getFeeReport: async (filters = {}) => {
    const response = await apiClient.get("/reports/fees", {
      params: filters,
    });
    return response.data.data;
  },

  getExamReport: async (filters = {}) => {
    const response = await apiClient.get("/reports/exams", {
      params: filters,
    });
    return response.data.data;
  },

  getTransportReport: async (filters = {}) => {
    const response = await apiClient.get("/reports/transport", {
      params: filters,
    });
    return response.data.data;
  },
};
