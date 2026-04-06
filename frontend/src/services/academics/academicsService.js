import { apiClient } from "../http/apiClient";

export const academicsService = {
  getSummary: async () => {
    const { data } = await apiClient.get("/academics/summary");
    return data.data;
  },
  getCalendar: async (params) => {
    const { data } = await apiClient.get("/academics/calendar", { params });
    return data.data;
  },
  getStudentView: async (params) => {
    const { data } = await apiClient.get("/academics/student-view", { params });
    return data.data;
  },
  getRecords: async (entityKey, params) => {
    const { data } = await apiClient.get(`/academics/${entityKey}`, { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getRecordById: async (entityKey, recordId) => {
    const { data } = await apiClient.get(`/academics/${entityKey}/${recordId}`);
    return data.data;
  },
  createRecord: async (entityKey, payload) => {
    const { data } = await apiClient.post(`/academics/${entityKey}`, payload);
    return data.data;
  },
  updateRecord: async (entityKey, recordId, payload) => {
    const { data } = await apiClient.patch(
      `/academics/${entityKey}/${recordId}`,
      payload,
    );
    return data.data;
  },
  updateRecordStatus: async (entityKey, recordId, payload) => {
    const { data } = await apiClient.patch(
      `/academics/${entityKey}/${recordId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateRecord: async (entityKey, recordId) => {
    const { data } = await apiClient.delete(
      `/academics/${entityKey}/${recordId}`,
    );
    return data.data;
  },
};

