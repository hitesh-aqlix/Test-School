import { apiClient } from "../http/apiClient";

export const examsService = {
  getSummary: async () => {
    const { data } = await apiClient.get("/exams/summary");
    return data.data;
  },
  getSchedules: async (params) => {
    const { data } = await apiClient.get("/exams/schedules", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getScheduleById: async (scheduleId) => {
    const { data } = await apiClient.get(`/exams/schedules/${scheduleId}`);
    return data.data;
  },
  createSchedule: async (payload) => {
    const { data } = await apiClient.post("/exams/schedules", payload);
    return data.data;
  },
  updateSchedule: async (scheduleId, payload) => {
    const { data } = await apiClient.patch(`/exams/schedules/${scheduleId}`, payload);
    return data.data;
  },
  updateScheduleStatus: async (scheduleId, payload) => {
    const { data } = await apiClient.patch(
      `/exams/schedules/${scheduleId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateSchedule: async (scheduleId) => {
    const { data } = await apiClient.delete(`/exams/schedules/${scheduleId}`);
    return data.data;
  },
  getExamTypeOptions: async () => {
    const { data } = await apiClient.get("/master-setup/exam-types", {
      params: { status: "active", limit: 50 },
    });
    return data.data;
  },
  getMarksRegister: async (scheduleId) => {
    const { data } = await apiClient.get(`/exams/schedules/${scheduleId}/marks`);
    return data.data;
  },
  saveMarksRegister: async (scheduleId, payload) => {
    const { data } = await apiClient.put(
      `/exams/schedules/${scheduleId}/marks`,
      payload,
    );
    return data.data;
  },
  getClassResults: async (params) => {
    const { data } = await apiClient.get("/exams/results/class", { params });
    return {
      records: data.data,
      meta: data.meta,
      summary: data.meta?.summary ?? null,
      schedule: data.meta?.schedule ?? null,
    };
  },
  getResultById: async (resultId) => {
    const { data } = await apiClient.get(`/exams/results/${resultId}`);
    return data.data;
  },
  getStudentResults: async (studentId) => {
    const { data } = await apiClient.get(`/exams/results/students/${studentId}`);
    return data.data;
  },
  getMyResults: async () => {
    const { data } = await apiClient.get("/exams/results/me");
    return data.data;
  },
  getMyResultById: async (resultId) => {
    const { data } = await apiClient.get(`/exams/results/me/${resultId}`);
    return data.data;
  },
};
