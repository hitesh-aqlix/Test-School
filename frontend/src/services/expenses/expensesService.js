import { apiClient } from "../http/apiClient";

export const expensesService = {
  getSummary: async () => {
    const { data } = await apiClient.get("/expenses/summary");
    return data.data;
  },
  getCategories: async (params) => {
    const { data } = await apiClient.get("/expenses/categories", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getCategoryById: async (categoryId) => {
    const { data } = await apiClient.get(`/expenses/categories/${categoryId}`);
    return data.data;
  },
  createCategory: async (payload) => {
    const { data } = await apiClient.post("/expenses/categories", payload);
    return data.data;
  },
  updateCategory: async (categoryId, payload) => {
    const { data } = await apiClient.put(`/expenses/categories/${categoryId}`, payload);
    return data.data;
  },
  updateCategoryStatus: async (categoryId, payload) => {
    const { data } = await apiClient.patch(
      `/expenses/categories/${categoryId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateCategory: async (categoryId) => {
    const { data } = await apiClient.delete(`/expenses/categories/${categoryId}`);
    return data.data;
  },
  getParties: async (params) => {
    const { data } = await apiClient.get("/expenses/parties", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getPartyById: async (partyId) => {
    const { data } = await apiClient.get(`/expenses/parties/${partyId}`);
    return data.data;
  },
  createParty: async (payload) => {
    const { data } = await apiClient.post("/expenses/parties", payload);
    return data.data;
  },
  updateParty: async (partyId, payload) => {
    const { data } = await apiClient.put(`/expenses/parties/${partyId}`, payload);
    return data.data;
  },
  updatePartyStatus: async (partyId, payload) => {
    const { data } = await apiClient.patch(
      `/expenses/parties/${partyId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateParty: async (partyId) => {
    const { data } = await apiClient.delete(`/expenses/parties/${partyId}`);
    return data.data;
  },
  getEntries: async (params) => {
    const { data } = await apiClient.get("/expenses/entries", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getEntryById: async (expenseId) => {
    const { data } = await apiClient.get(`/expenses/entries/${expenseId}`);
    return data.data;
  },
  createEntry: async (payload) => {
    const { data } = await apiClient.post("/expenses/entries", payload);
    return data.data;
  },
  updateEntry: async (expenseId, payload) => {
    const { data } = await apiClient.put(`/expenses/entries/${expenseId}`, payload);
    return data.data;
  },
  updateEntryStatus: async (expenseId, payload) => {
    const { data } = await apiClient.patch(
      `/expenses/entries/${expenseId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateEntry: async (expenseId) => {
    const { data } = await apiClient.delete(`/expenses/entries/${expenseId}`);
    return data.data;
  },
  getCashbook: async (params) => {
    const { data } = await apiClient.get("/expenses/cashbook", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
};
