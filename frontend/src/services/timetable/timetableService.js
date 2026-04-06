import { apiClient } from "../http/apiClient";

export const timetableService = {
  getSummary: async () => {
    const { data } = await apiClient.get("/timetable/summary");
    return data.data;
  },
  getPeriodMasters: async (params) => {
    const { data } = await apiClient.get("/timetable/periods", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getPeriodMasterById: async (periodId) => {
    const { data } = await apiClient.get(`/timetable/periods/${periodId}`);
    return data.data;
  },
  createPeriodMaster: async (payload) => {
    const { data } = await apiClient.post("/timetable/periods", payload);
    return data.data;
  },
  updatePeriodMaster: async (periodId, payload) => {
    const { data } = await apiClient.patch(
      `/timetable/periods/${periodId}`,
      payload,
    );
    return data.data;
  },
  updatePeriodMasterStatus: async (periodId, payload) => {
    const { data } = await apiClient.patch(
      `/timetable/periods/${periodId}/status`,
      payload,
    );
    return data.data;
  },
  deactivatePeriodMaster: async (periodId) => {
    const { data } = await apiClient.delete(`/timetable/periods/${periodId}`);
    return data.data;
  },
  getClassTimetables: async (params) => {
    const { data } = await apiClient.get("/timetable/class", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getClassTimetableById: async (timetableId) => {
    const { data } = await apiClient.get(`/timetable/class/${timetableId}`);
    return data.data;
  },
  createClassTimetable: async (payload) => {
    const { data } = await apiClient.post("/timetable/class", payload);
    return data.data;
  },
  updateClassTimetable: async (timetableId, payload) => {
    const { data } = await apiClient.patch(
      `/timetable/class/${timetableId}`,
      payload,
    );
    return data.data;
  },
  updateClassTimetableStatus: async (timetableId, payload) => {
    const { data } = await apiClient.patch(
      `/timetable/class/${timetableId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateClassTimetable: async (timetableId) => {
    const { data } = await apiClient.delete(`/timetable/class/${timetableId}`);
    return data.data;
  },
  getTeacherTimetables: async (params) => {
    const { data } = await apiClient.get("/timetable/teachers", { params });
    return data.data;
  },
  getMyTeacherTimetable: async (params) => {
    const { data } = await apiClient.get("/timetable/teachers/me", { params });
    return data.data;
  },
  getMyStudentTimetable: async () => {
    const { data } = await apiClient.get("/timetable/students/me");
    return data.data;
  },
};
