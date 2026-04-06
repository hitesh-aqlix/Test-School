import { apiClient } from "../http/apiClient";

export const transportService = {
  getSummary: async () => {
    const { data } = await apiClient.get("/transport/summary");
    return data.data;
  },
  getLocations: async (params) => {
    const { data } = await apiClient.get("/transport/locations", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  createLocation: async (payload) => {
    const { data } = await apiClient.post("/transport/locations", payload);
    return data.data;
  },
  updateLocation: async (locationId, payload) => {
    const { data } = await apiClient.put(`/transport/locations/${locationId}`, payload);
    return data.data;
  },
  updateLocationStatus: async (locationId, payload) => {
    const { data } = await apiClient.patch(
      `/transport/locations/${locationId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateLocation: async (locationId) => {
    const { data } = await apiClient.delete(`/transport/locations/${locationId}`);
    return data.data;
  },
  getVehicles: async (params) => {
    const { data } = await apiClient.get("/transport/vehicles", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  createVehicle: async (payload) => {
    const { data } = await apiClient.post("/transport/vehicles", payload);
    return data.data;
  },
  updateVehicle: async (vehicleId, payload) => {
    const { data } = await apiClient.put(`/transport/vehicles/${vehicleId}`, payload);
    return data.data;
  },
  updateVehicleStatus: async (vehicleId, payload) => {
    const { data } = await apiClient.patch(
      `/transport/vehicles/${vehicleId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateVehicle: async (vehicleId) => {
    const { data } = await apiClient.delete(`/transport/vehicles/${vehicleId}`);
    return data.data;
  },
  getDrivers: async (params) => {
    const { data } = await apiClient.get("/transport/drivers", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  createDriver: async (payload) => {
    const { data } = await apiClient.post("/transport/drivers", payload);
    return data.data;
  },
  updateDriver: async (driverId, payload) => {
    const { data } = await apiClient.put(`/transport/drivers/${driverId}`, payload);
    return data.data;
  },
  updateDriverStatus: async (driverId, payload) => {
    const { data } = await apiClient.patch(
      `/transport/drivers/${driverId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateDriver: async (driverId) => {
    const { data } = await apiClient.delete(`/transport/drivers/${driverId}`);
    return data.data;
  },
  getRoutes: async (params) => {
    const { data } = await apiClient.get("/transport/routes", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getRouteById: async (routeId) => {
    const { data } = await apiClient.get(`/transport/routes/${routeId}`);
    return data.data;
  },
  createRoute: async (payload) => {
    const { data } = await apiClient.post("/transport/routes", payload);
    return data.data;
  },
  updateRoute: async (routeId, payload) => {
    const { data } = await apiClient.put(`/transport/routes/${routeId}`, payload);
    return data.data;
  },
  updateRouteStatus: async (routeId, payload) => {
    const { data } = await apiClient.patch(
      `/transport/routes/${routeId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateRoute: async (routeId) => {
    const { data } = await apiClient.delete(`/transport/routes/${routeId}`);
    return data.data;
  },
  getRouteStudents: async (routeId, params) => {
    const { data } = await apiClient.get(`/transport/routes/${routeId}/students`, {
      params,
    });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getAssignments: async (params) => {
    const { data } = await apiClient.get("/transport/assignments", { params });
    return {
      records: data.data,
      meta: data.meta,
    };
  },
  getAssignmentById: async (assignmentId) => {
    const { data } = await apiClient.get(`/transport/assignments/${assignmentId}`);
    return data.data;
  },
  createAssignment: async (payload) => {
    const { data } = await apiClient.post("/transport/assignments", payload);
    return data.data;
  },
  updateAssignment: async (assignmentId, payload) => {
    const { data } = await apiClient.put(
      `/transport/assignments/${assignmentId}`,
      payload,
    );
    return data.data;
  },
  updateAssignmentStatus: async (assignmentId, payload) => {
    const { data } = await apiClient.patch(
      `/transport/assignments/${assignmentId}/status`,
      payload,
    );
    return data.data;
  },
  deactivateAssignment: async (assignmentId) => {
    const { data } = await apiClient.delete(`/transport/assignments/${assignmentId}`);
    return data.data;
  },
  getMyAssignment: async () => {
    const { data } = await apiClient.get("/transport/assignments/me");
    return data.data;
  },
};
