import { apiClient } from "../http/apiClient";

export const studentService = {
  getStudents: async (params) => {
    const { data } = await apiClient.get("/students", {
      params,
    });

    return {
      students: data.data,
      meta: data.meta,
    };
  },
  getStudentById: async (studentId) => {
    const { data } = await apiClient.get(`/students/${studentId}`);
    return data.data;
  },
  getMyStudentProfile: async () => {
    const { data } = await apiClient.get("/students/me");
    return data.data;
  },
  createStudent: async (payload) => {
    const { data } = await apiClient.post("/students", payload);
    return data.data;
  },
  updateStudent: async (studentId, payload) => {
    const { data } = await apiClient.patch(`/students/${studentId}`, payload);
    return data.data;
  },
  updateStudentStatus: async (studentId, payload) => {
    const { data } = await apiClient.patch(
      `/students/${studentId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateStudent: async (studentId) => {
    const { data } = await apiClient.delete(`/students/${studentId}`);
    return data.data;
  },
};

