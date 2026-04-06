import { apiClient } from "../http/apiClient";

export const feesService = {
  getSummary: async () => {
    const { data } = await apiClient.get("/fees/summary");
    return data.data;
  },
  getStructures: async (params) => {
    const { data } = await apiClient.get("/fees/structures", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getStructureById: async (structureId) => {
    const { data } = await apiClient.get(`/fees/structures/${structureId}`);
    return data.data;
  },
  createStructure: async (payload) => {
    const { data } = await apiClient.post("/fees/structures", payload);
    return data.data;
  },
  updateStructure: async (structureId, payload) => {
    const { data } = await apiClient.put(`/fees/structures/${structureId}`, payload);
    return data.data;
  },
  updateStructureStatus: async (structureId, payload) => {
    const { data } = await apiClient.patch(
      `/fees/structures/${structureId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateStructure: async (structureId) => {
    const { data } = await apiClient.delete(`/fees/structures/${structureId}`);
    return data.data;
  },
  getAssignments: async (params) => {
    const { data } = await apiClient.get("/fees/assignments", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getPendingAssignments: async (params) => {
    const { data } = await apiClient.get("/fees/assignments/pending", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getAssignmentById: async (assignmentId) => {
    const { data } = await apiClient.get(`/fees/assignments/${assignmentId}`);
    return data.data;
  },
  createAssignment: async (payload) => {
    const { data } = await apiClient.post("/fees/assignments", payload);
    return data.data;
  },
  updateAssignment: async (assignmentId, payload) => {
    const { data } = await apiClient.put(`/fees/assignments/${assignmentId}`, payload);
    return data.data;
  },
  updateAssignmentStatus: async (assignmentId, payload) => {
    const { data } = await apiClient.patch(
      `/fees/assignments/${assignmentId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateAssignment: async (assignmentId) => {
    const { data } = await apiClient.delete(`/fees/assignments/${assignmentId}`);
    return data.data;
  },
  getPayments: async (params) => {
    const { data } = await apiClient.get("/fees/payments", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  collectPayment: async (payload) => {
    const { data } = await apiClient.post("/fees/payments", payload);
    return data.data;
  },
  getStudentLedger: async (studentId) => {
    const { data } = await apiClient.get(`/fees/ledger/students/${studentId}`);
    return data.data;
  },
  getMyLedger: async () => {
    const { data } = await apiClient.get("/fees/ledger/me");
    return data.data;
  },
};
