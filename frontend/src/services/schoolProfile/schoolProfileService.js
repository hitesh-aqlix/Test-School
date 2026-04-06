import { apiClient } from "../http/apiClient";

export const schoolProfileService = {
  getSchoolProfile: async () => {
    const { data } = await apiClient.get("/school-profile");
    return data.data;
  },
  getSchoolProfileById: async (schoolProfileId) => {
    const { data } = await apiClient.get(`/school-profile/${schoolProfileId}`);
    return data.data;
  },
  createSchoolProfile: async (payload) => {
    const { data } = await apiClient.post("/school-profile", payload);
    return data.data;
  },
  updateSchoolProfile: async (schoolProfileId, payload) => {
    const { data } = await apiClient.patch(
      `/school-profile/${schoolProfileId}`,
      payload,
    );
    return data.data;
  },
  updateSchoolProfileStatus: async (schoolProfileId, payload) => {
    const { data } = await apiClient.patch(
      `/school-profile/${schoolProfileId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateSchoolProfile: async (schoolProfileId) => {
    const { data } = await apiClient.delete(`/school-profile/${schoolProfileId}`);
    return data.data;
  },
};
