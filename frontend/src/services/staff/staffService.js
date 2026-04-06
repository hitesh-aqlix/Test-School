import { apiClient } from "../http/apiClient";

export const staffService = {
  getStaff: async (params) => {
    const { data } = await apiClient.get("/staff", { params });

    return {
      staff: data.data,
      meta: data.meta,
    };
  },
  getStaffById: async (staffId) => {
    const { data } = await apiClient.get(`/staff/${staffId}`);
    return data.data;
  },
  getMyStaffProfile: async () => {
    const { data } = await apiClient.get("/staff/me");
    return data.data;
  },
  createStaff: async (payload) => {
    const { data } = await apiClient.post("/staff", payload);
    return data.data;
  },
  updateStaff: async (staffId, payload) => {
    const { data } = await apiClient.patch(`/staff/${staffId}`, payload);
    return data.data;
  },
  updateStaffStatus: async (staffId, payload) => {
    const { data } = await apiClient.patch(`/staff/${staffId}/status`, payload);
    return data.data;
  },
  deactivateStaff: async (staffId) => {
    const { data } = await apiClient.delete(`/staff/${staffId}`);
    return data.data;
  },
};
