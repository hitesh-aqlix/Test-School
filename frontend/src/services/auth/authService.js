import { apiClient } from "../http/apiClient";

export const authService = {
  login: async (credentials) => {
    const { data } = await apiClient.post("/auth/login", credentials, {
      skipAuthRefresh: true,
    });
    return data.data;
  },
  getCurrentUser: async () => {
    const { data } = await apiClient.get("/auth/me", {
      skipAuthRefresh: true,
    });
    return data.data;
  },
  refreshSession: async () => {
    const { data } = await apiClient.post(
      "/auth/refresh",
      {},
      {
        skipAuthRefresh: true,
      },
    );
    return data.data;
  },
  logout: async () => {
    await apiClient.post(
      "/auth/logout",
      {},
      {
        skipAuthRefresh: true,
      },
    );
  },
};
