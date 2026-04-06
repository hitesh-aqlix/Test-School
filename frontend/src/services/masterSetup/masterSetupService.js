import { apiClient } from "../http/apiClient";

export const masterSetupService = {
  getRecords: async (masterKey, params) => {
    const { data } = await apiClient.get(`/master-setup/${masterKey}`, {
      params,
    });

    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getRecordById: async (masterKey, recordId) => {
    const { data } = await apiClient.get(`/master-setup/${masterKey}/${recordId}`);
    return data.data;
  },
  createRecord: async (masterKey, payload) => {
    const { data } = await apiClient.post(`/master-setup/${masterKey}`, payload);
    return data.data;
  },
  updateRecord: async (masterKey, recordId, payload) => {
    const { data } = await apiClient.patch(
      `/master-setup/${masterKey}/${recordId}`,
      payload,
    );
    return data.data;
  },
  updateRecordStatus: async (masterKey, recordId, payload) => {
    const { data } = await apiClient.patch(
      `/master-setup/${masterKey}/${recordId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateRecord: async (masterKey, recordId) => {
    const { data } = await apiClient.delete(
      `/master-setup/${masterKey}/${recordId}`,
    );
    return data.data;
  },
};
