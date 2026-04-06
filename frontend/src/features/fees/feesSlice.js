import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { feesService } from "../../services/fees/feesService";
import { getApiErrorMessage } from "../../utils/api";
import { clearSession, logout } from "../auth/authSlice";
import {
  createCollectionState,
  defaultFeeAssignmentFilters,
  defaultFeePaymentFilters,
  defaultFeeStructureFilters,
  defaultPendingFeeFilters,
} from "./feesHelpers";

const initialState = {
  summary: {
    data: null,
    status: "idle",
    error: null,
  },
  structures: createCollectionState({ ...defaultFeeStructureFilters }),
  assignments: createCollectionState({ ...defaultFeeAssignmentFilters }),
  payments: createCollectionState({ ...defaultFeePaymentFilters }),
  pending: createCollectionState({ ...defaultPendingFeeFilters }),
  ledger: {
    data: null,
    status: "idle",
    error: null,
  },
  selfLedger: {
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

export const fetchFeesSummary = createAsyncThunk(
  "fees/fetchSummary",
  async (_, { rejectWithValue }) => {
    try {
      return await feesService.getSummary();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the fees summary."),
      );
    }
  },
);

export const fetchFeeStructures = createAsyncThunk(
  "fees/fetchStructures",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().fees.structures;
      return await feesService.getStructures({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load fee structures."),
      );
    }
  },
);

export const fetchFeeStructureById = createAsyncThunk(
  "fees/fetchStructureById",
  async (structureId, { rejectWithValue }) => {
    try {
      return await feesService.getStructureById(structureId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the fee structure."),
      );
    }
  },
);

export const createFeeStructureRecord = createAsyncThunk(
  "fees/createStructure",
  async (payload, { rejectWithValue }) => {
    try {
      return await feesService.createStructure(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the fee structure."),
      );
    }
  },
);

export const updateFeeStructureRecord = createAsyncThunk(
  "fees/updateStructure",
  async ({ structureId, payload }, { rejectWithValue }) => {
    try {
      return await feesService.updateStructure(structureId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the fee structure."),
      );
    }
  },
);

export const updateFeeStructureRecordStatus = createAsyncThunk(
  "fees/updateStructureStatus",
  async ({ structureId, payload }, { rejectWithValue }) => {
    try {
      return await feesService.updateStructureStatus(structureId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the fee structure status."),
      );
    }
  },
);

export const deactivateFeeStructureRecord = createAsyncThunk(
  "fees/deactivateStructure",
  async (structureId, { rejectWithValue }) => {
    try {
      return await feesService.deactivateStructure(structureId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to deactivate the fee structure."),
      );
    }
  },
);

export const fetchFeeAssignments = createAsyncThunk(
  "fees/fetchAssignments",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().fees.assignments;
      return await feesService.getAssignments({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load fee assignments."),
      );
    }
  },
);

export const fetchFeeAssignmentById = createAsyncThunk(
  "fees/fetchAssignmentById",
  async (assignmentId, { rejectWithValue }) => {
    try {
      return await feesService.getAssignmentById(assignmentId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the fee assignment."),
      );
    }
  },
);

export const createFeeAssignmentRecord = createAsyncThunk(
  "fees/createAssignment",
  async (payload, { rejectWithValue }) => {
    try {
      return await feesService.createAssignment(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the fee assignment."),
      );
    }
  },
);

export const updateFeeAssignmentRecord = createAsyncThunk(
  "fees/updateAssignment",
  async ({ assignmentId, payload }, { rejectWithValue }) => {
    try {
      return await feesService.updateAssignment(assignmentId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the fee assignment."),
      );
    }
  },
);

export const updateFeeAssignmentRecordStatus = createAsyncThunk(
  "fees/updateAssignmentStatus",
  async ({ assignmentId, payload }, { rejectWithValue }) => {
    try {
      return await feesService.updateAssignmentStatus(assignmentId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the fee assignment status."),
      );
    }
  },
);

export const deactivateFeeAssignmentRecord = createAsyncThunk(
  "fees/deactivateAssignment",
  async (assignmentId, { rejectWithValue }) => {
    try {
      return await feesService.deactivateAssignment(assignmentId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to deactivate the fee assignment."),
      );
    }
  },
);

export const fetchPendingFeeAssignments = createAsyncThunk(
  "fees/fetchPendingAssignments",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().fees.pending;
      return await feesService.getPendingAssignments({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load pending dues."),
      );
    }
  },
);

export const fetchFeePayments = createAsyncThunk(
  "fees/fetchPayments",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().fees.payments;
      return await feesService.getPayments({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load fee payments."),
      );
    }
  },
);

export const collectFeePaymentRecord = createAsyncThunk(
  "fees/collectPayment",
  async (payload, { rejectWithValue }) => {
    try {
      return await feesService.collectPayment(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to collect the fee payment."),
      );
    }
  },
);

export const fetchStudentFeeLedger = createAsyncThunk(
  "fees/fetchStudentLedger",
  async (studentId, { rejectWithValue }) => {
    try {
      return await feesService.getStudentLedger(studentId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the student fee ledger."),
      );
    }
  },
);

export const fetchMyFeeLedger = createAsyncThunk(
  "fees/fetchMyLedger",
  async (_, { rejectWithValue }) => {
    try {
      return await feesService.getMyLedger();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load your fee ledger."),
      );
    }
  },
);

const feesSlice = createSlice({
  name: "fees",
  initialState,
  reducers: {
    setFeeStructureFilters(state, action) {
      state.structures.filters = {
        ...state.structures.filters,
        ...action.payload,
      };
      state.structures.pagination.page = 1;
    },
    setFeeStructurePage(state, action) {
      state.structures.pagination.page = action.payload;
    },
    setFeeStructurePageSize(state, action) {
      state.structures.pagination.limit = action.payload;
      state.structures.pagination.page = 1;
    },
    clearSelectedFeeStructure(state) {
      state.structures.selectedRecord = null;
      state.structures.detailStatus = "idle";
    },
    setFeeAssignmentFilters(state, action) {
      state.assignments.filters = {
        ...state.assignments.filters,
        ...action.payload,
      };
      state.assignments.pagination.page = 1;
    },
    setFeeAssignmentPage(state, action) {
      state.assignments.pagination.page = action.payload;
    },
    setFeeAssignmentPageSize(state, action) {
      state.assignments.pagination.limit = action.payload;
      state.assignments.pagination.page = 1;
    },
    clearSelectedFeeAssignment(state) {
      state.assignments.selectedRecord = null;
      state.assignments.detailStatus = "idle";
    },
    setFeePaymentFilters(state, action) {
      state.payments.filters = {
        ...state.payments.filters,
        ...action.payload,
      };
      state.payments.pagination.page = 1;
    },
    setFeePaymentPage(state, action) {
      state.payments.pagination.page = action.payload;
    },
    setFeePaymentPageSize(state, action) {
      state.payments.pagination.limit = action.payload;
      state.payments.pagination.page = 1;
    },
    setPendingFeeFilters(state, action) {
      state.pending.filters = {
        ...state.pending.filters,
        ...action.payload,
      };
      state.pending.pagination.page = 1;
    },
    setPendingFeePage(state, action) {
      state.pending.pagination.page = action.payload;
    },
    setPendingFeePageSize(state, action) {
      state.pending.pagination.limit = action.payload;
      state.pending.pagination.page = 1;
    },
    clearFeesError(state) {
      state.summary.error = null;
      state.structures.error = null;
      state.assignments.error = null;
      state.payments.error = null;
      state.pending.error = null;
      state.ledger.error = null;
      state.selfLedger.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeesSummary.pending, (state) => {
        state.summary.status = "loading";
        state.summary.error = null;
      })
      .addCase(fetchFeesSummary.fulfilled, (state, action) => {
        state.summary.status = "succeeded";
        state.summary.data = action.payload;
      })
      .addCase(fetchFeesSummary.rejected, (state, action) => {
        state.summary.status = "failed";
        state.summary.error = action.payload;
      })
      .addCase(fetchFeeStructures.pending, (state) => {
        state.structures.listStatus = "loading";
        state.structures.error = null;
      })
      .addCase(fetchFeeStructures.fulfilled, (state, action) => {
        state.structures.listStatus = "succeeded";
        applyPaginatedResult(state.structures, action.payload);
      })
      .addCase(fetchFeeStructures.rejected, (state, action) => {
        state.structures.listStatus = "failed";
        state.structures.error = action.payload;
      })
      .addCase(fetchFeeStructureById.pending, (state) => {
        state.structures.detailStatus = "loading";
        state.structures.error = null;
      })
      .addCase(fetchFeeStructureById.fulfilled, (state, action) => {
        state.structures.detailStatus = "succeeded";
        state.structures.selectedRecord = action.payload;
      })
      .addCase(fetchFeeStructureById.rejected, (state, action) => {
        state.structures.detailStatus = "failed";
        state.structures.error = action.payload;
      })
      .addCase(createFeeStructureRecord.pending, (state) => {
        state.structures.mutationStatus = "loading";
        state.structures.error = null;
      })
      .addCase(createFeeStructureRecord.fulfilled, (state, action) => {
        state.structures.mutationStatus = "succeeded";
        state.structures.selectedRecord = action.payload;
        state.structures.list = [action.payload, ...state.structures.list];
      })
      .addCase(createFeeStructureRecord.rejected, (state, action) => {
        state.structures.mutationStatus = "failed";
        state.structures.error = action.payload;
      })
      .addCase(updateFeeStructureRecord.pending, (state) => {
        state.structures.mutationStatus = "loading";
        state.structures.error = null;
      })
      .addCase(updateFeeStructureRecord.fulfilled, (state, action) => {
        state.structures.mutationStatus = "succeeded";
        syncCollectionRecord(state.structures, action.payload);
      })
      .addCase(updateFeeStructureRecord.rejected, (state, action) => {
        state.structures.mutationStatus = "failed";
        state.structures.error = action.payload;
      })
      .addCase(updateFeeStructureRecordStatus.pending, (state) => {
        state.structures.mutationStatus = "loading";
        state.structures.error = null;
      })
      .addCase(updateFeeStructureRecordStatus.fulfilled, (state, action) => {
        state.structures.mutationStatus = "succeeded";
        syncCollectionRecord(state.structures, action.payload);
      })
      .addCase(updateFeeStructureRecordStatus.rejected, (state, action) => {
        state.structures.mutationStatus = "failed";
        state.structures.error = action.payload;
      })
      .addCase(deactivateFeeStructureRecord.pending, (state) => {
        state.structures.mutationStatus = "loading";
        state.structures.error = null;
      })
      .addCase(deactivateFeeStructureRecord.fulfilled, (state, action) => {
        state.structures.mutationStatus = "succeeded";
        syncCollectionRecord(state.structures, action.payload);
      })
      .addCase(deactivateFeeStructureRecord.rejected, (state, action) => {
        state.structures.mutationStatus = "failed";
        state.structures.error = action.payload;
      })
      .addCase(fetchFeeAssignments.pending, (state) => {
        state.assignments.listStatus = "loading";
        state.assignments.error = null;
      })
      .addCase(fetchFeeAssignments.fulfilled, (state, action) => {
        state.assignments.listStatus = "succeeded";
        applyPaginatedResult(state.assignments, action.payload);
      })
      .addCase(fetchFeeAssignments.rejected, (state, action) => {
        state.assignments.listStatus = "failed";
        state.assignments.error = action.payload;
      })
      .addCase(fetchFeeAssignmentById.pending, (state) => {
        state.assignments.detailStatus = "loading";
        state.assignments.error = null;
      })
      .addCase(fetchFeeAssignmentById.fulfilled, (state, action) => {
        state.assignments.detailStatus = "succeeded";
        state.assignments.selectedRecord = action.payload;
      })
      .addCase(fetchFeeAssignmentById.rejected, (state, action) => {
        state.assignments.detailStatus = "failed";
        state.assignments.error = action.payload;
      })
      .addCase(createFeeAssignmentRecord.pending, (state) => {
        state.assignments.mutationStatus = "loading";
        state.assignments.error = null;
      })
      .addCase(createFeeAssignmentRecord.fulfilled, (state, action) => {
        state.assignments.mutationStatus = "succeeded";
        state.assignments.selectedRecord = action.payload;
        state.assignments.list = [action.payload, ...state.assignments.list];
      })
      .addCase(createFeeAssignmentRecord.rejected, (state, action) => {
        state.assignments.mutationStatus = "failed";
        state.assignments.error = action.payload;
      })
      .addCase(updateFeeAssignmentRecord.pending, (state) => {
        state.assignments.mutationStatus = "loading";
        state.assignments.error = null;
      })
      .addCase(updateFeeAssignmentRecord.fulfilled, (state, action) => {
        state.assignments.mutationStatus = "succeeded";
        syncCollectionRecord(state.assignments, action.payload);
      })
      .addCase(updateFeeAssignmentRecord.rejected, (state, action) => {
        state.assignments.mutationStatus = "failed";
        state.assignments.error = action.payload;
      })
      .addCase(updateFeeAssignmentRecordStatus.pending, (state) => {
        state.assignments.mutationStatus = "loading";
        state.assignments.error = null;
      })
      .addCase(updateFeeAssignmentRecordStatus.fulfilled, (state, action) => {
        state.assignments.mutationStatus = "succeeded";
        syncCollectionRecord(state.assignments, action.payload);
        syncCollectionRecord(state.pending, action.payload);
      })
      .addCase(updateFeeAssignmentRecordStatus.rejected, (state, action) => {
        state.assignments.mutationStatus = "failed";
        state.assignments.error = action.payload;
      })
      .addCase(deactivateFeeAssignmentRecord.pending, (state) => {
        state.assignments.mutationStatus = "loading";
        state.assignments.error = null;
      })
      .addCase(deactivateFeeAssignmentRecord.fulfilled, (state, action) => {
        state.assignments.mutationStatus = "succeeded";
        syncCollectionRecord(state.assignments, action.payload);
        syncCollectionRecord(state.pending, action.payload);
      })
      .addCase(deactivateFeeAssignmentRecord.rejected, (state, action) => {
        state.assignments.mutationStatus = "failed";
        state.assignments.error = action.payload;
      })
      .addCase(fetchPendingFeeAssignments.pending, (state) => {
        state.pending.listStatus = "loading";
        state.pending.error = null;
      })
      .addCase(fetchPendingFeeAssignments.fulfilled, (state, action) => {
        state.pending.listStatus = "succeeded";
        applyPaginatedResult(state.pending, action.payload);
      })
      .addCase(fetchPendingFeeAssignments.rejected, (state, action) => {
        state.pending.listStatus = "failed";
        state.pending.error = action.payload;
      })
      .addCase(fetchFeePayments.pending, (state) => {
        state.payments.listStatus = "loading";
        state.payments.error = null;
      })
      .addCase(fetchFeePayments.fulfilled, (state, action) => {
        state.payments.listStatus = "succeeded";
        applyPaginatedResult(state.payments, action.payload);
      })
      .addCase(fetchFeePayments.rejected, (state, action) => {
        state.payments.listStatus = "failed";
        state.payments.error = action.payload;
      })
      .addCase(collectFeePaymentRecord.pending, (state) => {
        state.payments.mutationStatus = "loading";
        state.payments.error = null;
      })
      .addCase(collectFeePaymentRecord.fulfilled, (state, action) => {
        state.payments.mutationStatus = "succeeded";
        state.payments.list = [action.payload, ...state.payments.list];
      })
      .addCase(collectFeePaymentRecord.rejected, (state, action) => {
        state.payments.mutationStatus = "failed";
        state.payments.error = action.payload;
      })
      .addCase(fetchStudentFeeLedger.pending, (state) => {
        state.ledger.status = "loading";
        state.ledger.error = null;
      })
      .addCase(fetchStudentFeeLedger.fulfilled, (state, action) => {
        state.ledger.status = "succeeded";
        state.ledger.data = action.payload;
      })
      .addCase(fetchStudentFeeLedger.rejected, (state, action) => {
        state.ledger.status = "failed";
        state.ledger.error = action.payload;
      })
      .addCase(fetchMyFeeLedger.pending, (state) => {
        state.selfLedger.status = "loading";
        state.selfLedger.error = null;
      })
      .addCase(fetchMyFeeLedger.fulfilled, (state, action) => {
        state.selfLedger.status = "succeeded";
        state.selfLedger.data = action.payload;
      })
      .addCase(fetchMyFeeLedger.rejected, (state, action) => {
        state.selfLedger.status = "failed";
        state.selfLedger.error = action.payload;
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addCase(clearSession, () => initialState);
  },
});

export const {
  clearFeesError,
  clearSelectedFeeAssignment,
  clearSelectedFeeStructure,
  setFeeAssignmentFilters,
  setFeeAssignmentPage,
  setFeeAssignmentPageSize,
  setFeePaymentFilters,
  setFeePaymentPage,
  setFeePaymentPageSize,
  setFeeStructureFilters,
  setFeeStructurePage,
  setFeeStructurePageSize,
  setPendingFeeFilters,
  setPendingFeePage,
  setPendingFeePageSize,
} = feesSlice.actions;

export default feesSlice.reducer;
