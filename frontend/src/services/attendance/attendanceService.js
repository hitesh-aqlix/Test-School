import { apiClient } from "../http/apiClient";

export const attendanceService = {
  getSummary: async (params) => {
    const { data } = await apiClient.get("/attendance/summary", { params });
    return data.data;
  },
  getStudentRegister: async (params) => {
    const { data } = await apiClient.get("/attendance/students/register", {
      params,
    });
    return data.data;
  },
  markStudentRegister: async (payload) => {
    const { data } = await apiClient.post("/attendance/students/register", payload);
    return data.data;
  },
  getStudentRecords: async (params) => {
    const { data } = await apiClient.get("/attendance/students", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getStudentHistory: async (studentId, params) => {
    const { data } = await apiClient.get(`/attendance/students/history/${studentId}`, {
      params,
    });
    return data.data;
  },
  getMyStudentAttendance: async (params) => {
    const { data } = await apiClient.get("/attendance/students/me", { params });
    return data.data;
  },
  getAbsentStudents: async (params) => {
    const { data } = await apiClient.get("/attendance/students/absent-list", {
      params,
    });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getStaffRegister: async (params) => {
    const { data } = await apiClient.get("/attendance/staff/register", {
      params,
    });
    return data.data;
  },
  markStaffRegister: async (payload) => {
    const { data } = await apiClient.post("/attendance/staff/register", payload);
    return data.data;
  },
  getStaffRecords: async (params) => {
    const { data } = await apiClient.get("/attendance/staff", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
};
