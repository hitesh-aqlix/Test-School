import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { transportService } from "../../services/transport/transportService";
import { getApiErrorMessage } from "../../utils/api";
import { clearSession, logout } from "../auth/authSlice";
import {
  createCollectionState,
  defaultTransportAssignmentFilters,
  defaultTransportDriverFilters,
  defaultTransportLocationFilters,
  defaultTransportRouteFilters,
  defaultTransportVehicleFilters,
} from "./transportHelpers";

const initialState = {
  summary: {
    data: null,
    status: "idle",
    error: null,
  },
  locations: createCollectionState({ ...defaultTransportLocationFilters }),
  vehicles: createCollectionState({ ...defaultTransportVehicleFilters }),
  drivers: createCollectionState({ ...defaultTransportDriverFilters }),
  routes: createCollectionState({ ...defaultTransportRouteFilters }),
  routeStudents: createCollectionState({ ...defaultTransportAssignmentFilters }),
  assignments: createCollectionState({ ...defaultTransportAssignmentFilters }),
  selfAssignment: {
    data: null,
    status: "idle",
    error: null,
  },
};

const syncCollectionRecord = (bucket, record) => {
  if (!record) {
    return;
  }

  const existingIndex = bucket.list.findIndex((item) => item.id === record.id);

  if (existingIndex >= 0) {
    bucket.list[existingIndex] = record;
  }

  if (bucket.selectedRecord?.id === record.id) {
    bucket.selectedRecord = record;
  }
};

const applyPaginatedResult = (bucket, payload) => {
  bucket.list = payload.records;
  bucket.pagination = {
    ...bucket.pagination,
    page: payload.meta.page,
    limit: payload.meta.limit,
    total: payload.meta.total,
    totalPages: payload.meta.totalPages,
  };
};

const getCollectionState = (state, bucket) => state.transport[bucket];

const createCollectionFetchThunk = (typePrefix, bucket, serviceGetter, fallback) =>
  createAsyncThunk(typePrefix, async (_, { getState, rejectWithValue }) => {
    try {
      const state = getCollectionState(getState(), bucket);
      return await serviceGetter({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, fallback));
    }
  });

export const fetchTransportSummary = createAsyncThunk(
  "transport/fetchSummary",
  async (_, { rejectWithValue }) => {
    try {
      return await transportService.getSummary();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the transport summary."),
      );
    }
  },
);

export const fetchTransportLocations = createCollectionFetchThunk(
  "transport/fetchLocations",
  "locations",
  transportService.getLocations,
  "Unable to load transport locations.",
);

export const fetchTransportVehicles = createCollectionFetchThunk(
  "transport/fetchVehicles",
  "vehicles",
  transportService.getVehicles,
  "Unable to load transport vehicles.",
);

export const fetchTransportDrivers = createCollectionFetchThunk(
  "transport/fetchDrivers",
  "drivers",
  transportService.getDrivers,
  "Unable to load transport drivers.",
);

export const fetchTransportRoutes = createCollectionFetchThunk(
  "transport/fetchRoutes",
  "routes",
  transportService.getRoutes,
  "Unable to load transport routes.",
);

export const fetchTransportAssignments = createCollectionFetchThunk(
  "transport/fetchAssignments",
  "assignments",
  transportService.getAssignments,
  "Unable to load transport assignments.",
);

export const fetchTransportRouteById = createAsyncThunk(
  "transport/fetchRouteById",
  async (routeId, { rejectWithValue }) => {
    try {
      return await transportService.getRouteById(routeId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the transport route."),
      );
    }
  },
);

export const fetchTransportRouteStudents = createAsyncThunk(
  "transport/fetchRouteStudents",
  async (routeId, { getState, rejectWithValue }) => {
    try {
      const state = getCollectionState(getState(), "routeStudents");
      return await transportService.getRouteStudents(routeId, {
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load route-wise students."),
      );
    }
  },
);

export const createTransportLocationRecord = createAsyncThunk(
  "transport/createLocation",
  async (payload, { rejectWithValue }) => {
    try {
      return await transportService.createLocation(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the transport location."),
      );
    }
  },
);

export const updateTransportLocationRecord = createAsyncThunk(
  "transport/updateLocation",
  async ({ locationId, payload }, { rejectWithValue }) => {
    try {
      return await transportService.updateLocation(locationId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the transport location."),
      );
    }
  },
);

export const updateTransportLocationRecordStatus = createAsyncThunk(
  "transport/updateLocationStatus",
  async ({ locationId, payload }, { rejectWithValue }) => {
    try {
      return await transportService.updateLocationStatus(locationId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(
          error,
          "Unable to update the transport location status.",
        ),
      );
    }
  },
);

export const deactivateTransportLocationRecord = createAsyncThunk(
  "transport/deactivateLocation",
  async (locationId, { rejectWithValue }) => {
    try {
      return await transportService.deactivateLocation(locationId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to deactivate the transport location."),
      );
    }
  },
);

export const createTransportVehicleRecord = createAsyncThunk(
  "transport/createVehicle",
  async (payload, { rejectWithValue }) => {
    try {
      return await transportService.createVehicle(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the transport vehicle."),
      );
    }
  },
);

export const updateTransportVehicleRecord = createAsyncThunk(
  "transport/updateVehicle",
  async ({ vehicleId, payload }, { rejectWithValue }) => {
    try {
      return await transportService.updateVehicle(vehicleId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the transport vehicle."),
      );
    }
  },
);

export const updateTransportVehicleRecordStatus = createAsyncThunk(
  "transport/updateVehicleStatus",
  async ({ vehicleId, payload }, { rejectWithValue }) => {
    try {
      return await transportService.updateVehicleStatus(vehicleId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(
          error,
          "Unable to update the transport vehicle status.",
        ),
      );
    }
  },
);

export const deactivateTransportVehicleRecord = createAsyncThunk(
  "transport/deactivateVehicle",
  async (vehicleId, { rejectWithValue }) => {
    try {
      return await transportService.deactivateVehicle(vehicleId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to deactivate the transport vehicle."),
      );
    }
  },
);

export const createTransportDriverRecord = createAsyncThunk(
  "transport/createDriver",
  async (payload, { rejectWithValue }) => {
    try {
      return await transportService.createDriver(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the transport driver."),
      );
    }
  },
);

export const updateTransportDriverRecord = createAsyncThunk(
  "transport/updateDriver",
  async ({ driverId, payload }, { rejectWithValue }) => {
    try {
      return await transportService.updateDriver(driverId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the transport driver."),
      );
    }
  },
);

export const updateTransportDriverRecordStatus = createAsyncThunk(
  "transport/updateDriverStatus",
  async ({ driverId, payload }, { rejectWithValue }) => {
    try {
      return await transportService.updateDriverStatus(driverId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the transport driver status."),
      );
    }
  },
);

export const deactivateTransportDriverRecord = createAsyncThunk(
  "transport/deactivateDriver",
  async (driverId, { rejectWithValue }) => {
    try {
      return await transportService.deactivateDriver(driverId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to deactivate the transport driver."),
      );
    }
  },
);

export const createTransportRouteRecord = createAsyncThunk(
  "transport/createRoute",
  async (payload, { rejectWithValue }) => {
    try {
      return await transportService.createRoute(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the transport route."),
      );
    }
  },
);

export const updateTransportRouteRecord = createAsyncThunk(
  "transport/updateRoute",
  async ({ routeId, payload }, { rejectWithValue }) => {
    try {
      return await transportService.updateRoute(routeId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the transport route."),
      );
    }
  },
);

export const updateTransportRouteRecordStatus = createAsyncThunk(
  "transport/updateRouteStatus",
  async ({ routeId, payload }, { rejectWithValue }) => {
    try {
      return await transportService.updateRouteStatus(routeId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the transport route status."),
      );
    }
  },
);

export const deactivateTransportRouteRecord = createAsyncThunk(
  "transport/deactivateRoute",
  async (routeId, { rejectWithValue }) => {
    try {
      return await transportService.deactivateRoute(routeId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to deactivate the transport route."),
      );
    }
  },
);

export const createTransportAssignmentRecord = createAsyncThunk(
  "transport/createAssignment",
  async (payload, { rejectWithValue }) => {
    try {
      return await transportService.createAssignment(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the transport assignment."),
      );
    }
  },
);

export const updateTransportAssignmentRecord = createAsyncThunk(
  "transport/updateAssignment",
  async ({ assignmentId, payload }, { rejectWithValue }) => {
    try {
      return await transportService.updateAssignment(assignmentId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the transport assignment."),
      );
    }
  },
);

export const updateTransportAssignmentRecordStatus = createAsyncThunk(
  "transport/updateAssignmentStatus",
  async ({ assignmentId, payload }, { rejectWithValue }) => {
    try {
      return await transportService.updateAssignmentStatus(assignmentId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(
          error,
          "Unable to update the transport assignment status.",
        ),
      );
    }
  },
);

export const deactivateTransportAssignmentRecord = createAsyncThunk(
  "transport/deactivateAssignment",
  async (assignmentId, { rejectWithValue }) => {
    try {
      return await transportService.deactivateAssignment(assignmentId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(
          error,
          "Unable to deactivate the transport assignment.",
        ),
      );
    }
  },
);

export const fetchMyTransportAssignment = createAsyncThunk(
  "transport/fetchMyAssignment",
  async (_, { rejectWithValue }) => {
    try {
      return await transportService.getMyAssignment();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load your transport details."),
      );
    }
  },
);

const setCollectionListLoading = (state, bucket, actionType) => {
  state[bucket][actionType] = "loading";
  state[bucket].error = null;
};

const setCollectionError = (state, bucket, actionType, payload) => {
  state[bucket][actionType] = "failed";
  state[bucket].error = payload;
};

const transportSlice = createSlice({
  name: "transport",
  initialState,
  reducers: {
    setTransportCollectionFilters(state, action) {
      const { bucket, filters } = action.payload;
      state[bucket].filters = {
        ...state[bucket].filters,
        ...filters,
      };
      state[bucket].pagination.page = 1;
    },
    setTransportCollectionPage(state, action) {
      const { bucket, page } = action.payload;
      state[bucket].pagination.page = page;
    },
    setTransportCollectionPageSize(state, action) {
      const { bucket, limit } = action.payload;
      state[bucket].pagination.limit = limit;
      state[bucket].pagination.page = 1;
    },
    clearTransportSelection(state, action) {
      const bucket = action.payload;
      state[bucket].selectedRecord = null;
      state[bucket].detailStatus = "idle";
    },
    clearTransportError(state) {
      state.summary.error = null;
      state.locations.error = null;
      state.vehicles.error = null;
      state.drivers.error = null;
      state.routes.error = null;
      state.routeStudents.error = null;
      state.assignments.error = null;
      state.selfAssignment.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransportSummary.pending, (state) => {
        state.summary.status = "loading";
        state.summary.error = null;
      })
      .addCase(fetchTransportSummary.fulfilled, (state, action) => {
        state.summary.status = "succeeded";
        state.summary.data = action.payload;
      })
      .addCase(fetchTransportSummary.rejected, (state, action) => {
        state.summary.status = "failed";
        state.summary.error = action.payload;
      })
      .addCase(fetchTransportLocations.pending, (state) => {
        setCollectionListLoading(state, "locations", "listStatus");
      })
      .addCase(fetchTransportLocations.fulfilled, (state, action) => {
        state.locations.listStatus = "succeeded";
        applyPaginatedResult(state.locations, action.payload);
      })
      .addCase(fetchTransportLocations.rejected, (state, action) => {
        setCollectionError(state, "locations", "listStatus", action.payload);
      })
      .addCase(createTransportLocationRecord.pending, (state) => {
        setCollectionListLoading(state, "locations", "mutationStatus");
      })
      .addCase(createTransportLocationRecord.fulfilled, (state, action) => {
        state.locations.mutationStatus = "succeeded";
        state.locations.list = [action.payload, ...state.locations.list];
      })
      .addCase(createTransportLocationRecord.rejected, (state, action) => {
        setCollectionError(state, "locations", "mutationStatus", action.payload);
      })
      .addCase(updateTransportLocationRecord.pending, (state) => {
        setCollectionListLoading(state, "locations", "mutationStatus");
      })
      .addCase(updateTransportLocationRecord.fulfilled, (state, action) => {
        state.locations.mutationStatus = "succeeded";
        syncCollectionRecord(state.locations, action.payload);
      })
      .addCase(updateTransportLocationRecord.rejected, (state, action) => {
        setCollectionError(state, "locations", "mutationStatus", action.payload);
      })
      .addCase(updateTransportLocationRecordStatus.pending, (state) => {
        setCollectionListLoading(state, "locations", "mutationStatus");
      })
      .addCase(updateTransportLocationRecordStatus.fulfilled, (state, action) => {
        state.locations.mutationStatus = "succeeded";
        syncCollectionRecord(state.locations, action.payload);
      })
      .addCase(updateTransportLocationRecordStatus.rejected, (state, action) => {
        setCollectionError(state, "locations", "mutationStatus", action.payload);
      })
      .addCase(deactivateTransportLocationRecord.pending, (state) => {
        setCollectionListLoading(state, "locations", "mutationStatus");
      })
      .addCase(deactivateTransportLocationRecord.fulfilled, (state, action) => {
        state.locations.mutationStatus = "succeeded";
        syncCollectionRecord(state.locations, action.payload);
      })
      .addCase(deactivateTransportLocationRecord.rejected, (state, action) => {
        setCollectionError(state, "locations", "mutationStatus", action.payload);
      })
      .addCase(fetchTransportVehicles.pending, (state) => {
        setCollectionListLoading(state, "vehicles", "listStatus");
      })
      .addCase(fetchTransportVehicles.fulfilled, (state, action) => {
        state.vehicles.listStatus = "succeeded";
        applyPaginatedResult(state.vehicles, action.payload);
      })
      .addCase(fetchTransportVehicles.rejected, (state, action) => {
        setCollectionError(state, "vehicles", "listStatus", action.payload);
      })
      .addCase(createTransportVehicleRecord.pending, (state) => {
        setCollectionListLoading(state, "vehicles", "mutationStatus");
      })
      .addCase(createTransportVehicleRecord.fulfilled, (state, action) => {
        state.vehicles.mutationStatus = "succeeded";
        state.vehicles.list = [action.payload, ...state.vehicles.list];
      })
      .addCase(createTransportVehicleRecord.rejected, (state, action) => {
        setCollectionError(state, "vehicles", "mutationStatus", action.payload);
      })
      .addCase(updateTransportVehicleRecord.pending, (state) => {
        setCollectionListLoading(state, "vehicles", "mutationStatus");
      })
      .addCase(updateTransportVehicleRecord.fulfilled, (state, action) => {
        state.vehicles.mutationStatus = "succeeded";
        syncCollectionRecord(state.vehicles, action.payload);
      })
      .addCase(updateTransportVehicleRecord.rejected, (state, action) => {
        setCollectionError(state, "vehicles", "mutationStatus", action.payload);
      })
      .addCase(updateTransportVehicleRecordStatus.pending, (state) => {
        setCollectionListLoading(state, "vehicles", "mutationStatus");
      })
      .addCase(updateTransportVehicleRecordStatus.fulfilled, (state, action) => {
        state.vehicles.mutationStatus = "succeeded";
        syncCollectionRecord(state.vehicles, action.payload);
      })
      .addCase(updateTransportVehicleRecordStatus.rejected, (state, action) => {
        setCollectionError(state, "vehicles", "mutationStatus", action.payload);
      })
      .addCase(deactivateTransportVehicleRecord.pending, (state) => {
        setCollectionListLoading(state, "vehicles", "mutationStatus");
      })
      .addCase(deactivateTransportVehicleRecord.fulfilled, (state, action) => {
        state.vehicles.mutationStatus = "succeeded";
        syncCollectionRecord(state.vehicles, action.payload);
      })
      .addCase(deactivateTransportVehicleRecord.rejected, (state, action) => {
        setCollectionError(state, "vehicles", "mutationStatus", action.payload);
      })
      .addCase(fetchTransportDrivers.pending, (state) => {
        setCollectionListLoading(state, "drivers", "listStatus");
      })
      .addCase(fetchTransportDrivers.fulfilled, (state, action) => {
        state.drivers.listStatus = "succeeded";
        applyPaginatedResult(state.drivers, action.payload);
      })
      .addCase(fetchTransportDrivers.rejected, (state, action) => {
        setCollectionError(state, "drivers", "listStatus", action.payload);
      })
      .addCase(createTransportDriverRecord.pending, (state) => {
        setCollectionListLoading(state, "drivers", "mutationStatus");
      })
      .addCase(createTransportDriverRecord.fulfilled, (state, action) => {
        state.drivers.mutationStatus = "succeeded";
        state.drivers.list = [action.payload, ...state.drivers.list];
      })
      .addCase(createTransportDriverRecord.rejected, (state, action) => {
        setCollectionError(state, "drivers", "mutationStatus", action.payload);
      })
      .addCase(updateTransportDriverRecord.pending, (state) => {
        setCollectionListLoading(state, "drivers", "mutationStatus");
      })
      .addCase(updateTransportDriverRecord.fulfilled, (state, action) => {
        state.drivers.mutationStatus = "succeeded";
        syncCollectionRecord(state.drivers, action.payload);
      })
      .addCase(updateTransportDriverRecord.rejected, (state, action) => {
        setCollectionError(state, "drivers", "mutationStatus", action.payload);
      })
      .addCase(updateTransportDriverRecordStatus.pending, (state) => {
        setCollectionListLoading(state, "drivers", "mutationStatus");
      })
      .addCase(updateTransportDriverRecordStatus.fulfilled, (state, action) => {
        state.drivers.mutationStatus = "succeeded";
        syncCollectionRecord(state.drivers, action.payload);
      })
      .addCase(updateTransportDriverRecordStatus.rejected, (state, action) => {
        setCollectionError(state, "drivers", "mutationStatus", action.payload);
      })
      .addCase(deactivateTransportDriverRecord.pending, (state) => {
        setCollectionListLoading(state, "drivers", "mutationStatus");
      })
      .addCase(deactivateTransportDriverRecord.fulfilled, (state, action) => {
        state.drivers.mutationStatus = "succeeded";
        syncCollectionRecord(state.drivers, action.payload);
      })
      .addCase(deactivateTransportDriverRecord.rejected, (state, action) => {
        setCollectionError(state, "drivers", "mutationStatus", action.payload);
      })
      .addCase(fetchTransportRoutes.pending, (state) => {
        setCollectionListLoading(state, "routes", "listStatus");
      })
      .addCase(fetchTransportRoutes.fulfilled, (state, action) => {
        state.routes.listStatus = "succeeded";
        applyPaginatedResult(state.routes, action.payload);
      })
      .addCase(fetchTransportRoutes.rejected, (state, action) => {
        setCollectionError(state, "routes", "listStatus", action.payload);
      })
      .addCase(fetchTransportRouteById.pending, (state) => {
        setCollectionListLoading(state, "routes", "detailStatus");
      })
      .addCase(fetchTransportRouteById.fulfilled, (state, action) => {
        state.routes.detailStatus = "succeeded";
        state.routes.selectedRecord = action.payload;
      })
      .addCase(fetchTransportRouteById.rejected, (state, action) => {
        setCollectionError(state, "routes", "detailStatus", action.payload);
      })
      .addCase(fetchTransportRouteStudents.pending, (state) => {
        setCollectionListLoading(state, "routeStudents", "listStatus");
      })
      .addCase(fetchTransportRouteStudents.fulfilled, (state, action) => {
        state.routeStudents.listStatus = "succeeded";
        applyPaginatedResult(state.routeStudents, action.payload);
      })
      .addCase(fetchTransportRouteStudents.rejected, (state, action) => {
        setCollectionError(state, "routeStudents", "listStatus", action.payload);
      })
      .addCase(createTransportRouteRecord.pending, (state) => {
        setCollectionListLoading(state, "routes", "mutationStatus");
      })
      .addCase(createTransportRouteRecord.fulfilled, (state, action) => {
        state.routes.mutationStatus = "succeeded";
        state.routes.selectedRecord = action.payload;
        state.routes.list = [action.payload, ...state.routes.list];
      })
      .addCase(createTransportRouteRecord.rejected, (state, action) => {
        setCollectionError(state, "routes", "mutationStatus", action.payload);
      })
      .addCase(updateTransportRouteRecord.pending, (state) => {
        setCollectionListLoading(state, "routes", "mutationStatus");
      })
      .addCase(updateTransportRouteRecord.fulfilled, (state, action) => {
        state.routes.mutationStatus = "succeeded";
        syncCollectionRecord(state.routes, action.payload);
      })
      .addCase(updateTransportRouteRecord.rejected, (state, action) => {
        setCollectionError(state, "routes", "mutationStatus", action.payload);
      })
      .addCase(updateTransportRouteRecordStatus.pending, (state) => {
        setCollectionListLoading(state, "routes", "mutationStatus");
      })
      .addCase(updateTransportRouteRecordStatus.fulfilled, (state, action) => {
        state.routes.mutationStatus = "succeeded";
        syncCollectionRecord(state.routes, action.payload);
      })
      .addCase(updateTransportRouteRecordStatus.rejected, (state, action) => {
        setCollectionError(state, "routes", "mutationStatus", action.payload);
      })
      .addCase(deactivateTransportRouteRecord.pending, (state) => {
        setCollectionListLoading(state, "routes", "mutationStatus");
      })
      .addCase(deactivateTransportRouteRecord.fulfilled, (state, action) => {
        state.routes.mutationStatus = "succeeded";
        syncCollectionRecord(state.routes, action.payload);
      })
      .addCase(deactivateTransportRouteRecord.rejected, (state, action) => {
        setCollectionError(state, "routes", "mutationStatus", action.payload);
      })
      .addCase(fetchTransportAssignments.pending, (state) => {
        setCollectionListLoading(state, "assignments", "listStatus");
      })
      .addCase(fetchTransportAssignments.fulfilled, (state, action) => {
        state.assignments.listStatus = "succeeded";
        applyPaginatedResult(state.assignments, action.payload);
      })
      .addCase(fetchTransportAssignments.rejected, (state, action) => {
        setCollectionError(state, "assignments", "listStatus", action.payload);
      })
      .addCase(createTransportAssignmentRecord.pending, (state) => {
        setCollectionListLoading(state, "assignments", "mutationStatus");
      })
      .addCase(createTransportAssignmentRecord.fulfilled, (state, action) => {
        state.assignments.mutationStatus = "succeeded";
        state.assignments.list = [action.payload, ...state.assignments.list];
      })
      .addCase(createTransportAssignmentRecord.rejected, (state, action) => {
        setCollectionError(state, "assignments", "mutationStatus", action.payload);
      })
      .addCase(updateTransportAssignmentRecord.pending, (state) => {
        setCollectionListLoading(state, "assignments", "mutationStatus");
      })
      .addCase(updateTransportAssignmentRecord.fulfilled, (state, action) => {
        state.assignments.mutationStatus = "succeeded";
        syncCollectionRecord(state.assignments, action.payload);
        syncCollectionRecord(state.routeStudents, action.payload);
      })
      .addCase(updateTransportAssignmentRecord.rejected, (state, action) => {
        setCollectionError(state, "assignments", "mutationStatus", action.payload);
      })
      .addCase(updateTransportAssignmentRecordStatus.pending, (state) => {
        setCollectionListLoading(state, "assignments", "mutationStatus");
      })
      .addCase(updateTransportAssignmentRecordStatus.fulfilled, (state, action) => {
        state.assignments.mutationStatus = "succeeded";
        syncCollectionRecord(state.assignments, action.payload);
        syncCollectionRecord(state.routeStudents, action.payload);
      })
      .addCase(updateTransportAssignmentRecordStatus.rejected, (state, action) => {
        setCollectionError(state, "assignments", "mutationStatus", action.payload);
      })
      .addCase(deactivateTransportAssignmentRecord.pending, (state) => {
        setCollectionListLoading(state, "assignments", "mutationStatus");
      })
      .addCase(deactivateTransportAssignmentRecord.fulfilled, (state, action) => {
        state.assignments.mutationStatus = "succeeded";
        syncCollectionRecord(state.assignments, action.payload);
        syncCollectionRecord(state.routeStudents, action.payload);
      })
      .addCase(deactivateTransportAssignmentRecord.rejected, (state, action) => {
        setCollectionError(state, "assignments", "mutationStatus", action.payload);
      })
      .addCase(fetchMyTransportAssignment.pending, (state) => {
        state.selfAssignment.status = "loading";
        state.selfAssignment.error = null;
      })
      .addCase(fetchMyTransportAssignment.fulfilled, (state, action) => {
        state.selfAssignment.status = "succeeded";
        state.selfAssignment.data = action.payload;
      })
      .addCase(fetchMyTransportAssignment.rejected, (state, action) => {
        state.selfAssignment.status = "failed";
        state.selfAssignment.error = action.payload;
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addCase(clearSession, () => initialState);
  },
});

export const {
  clearTransportError,
  clearTransportSelection,
  setTransportCollectionFilters,
  setTransportCollectionPage,
  setTransportCollectionPageSize,
} = transportSlice.actions;

export default transportSlice.reducer;
