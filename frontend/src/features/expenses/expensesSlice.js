import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { expensesService } from "../../services/expenses/expensesService";
import { getApiErrorMessage } from "../../utils/api";
import { clearSession, logout } from "../auth/authSlice";
import {
  createCollectionState,
  defaultCashbookFilters,
  defaultExpenseCategoryFilters,
  defaultExpenseEntryFilters,
  defaultExpensePartyFilters,
} from "./expensesHelpers";

const initialState = {
  summary: {
    data: null,
    status: "idle",
    error: null,
  },
  categories: createCollectionState({ ...defaultExpenseCategoryFilters }),
  parties: createCollectionState({ ...defaultExpensePartyFilters }),
  entries: createCollectionState({ ...defaultExpenseEntryFilters }),
  cashbook: createCollectionState({ ...defaultCashbookFilters }),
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

const getCollectionState = (state, bucket) => state.expenses[bucket];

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

export const fetchExpensesSummary = createAsyncThunk(
  "expenses/fetchSummary",
  async (_, { rejectWithValue }) => {
    try {
      return await expensesService.getSummary();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the expense summary."),
      );
    }
  },
);

export const fetchExpenseCategories = createCollectionFetchThunk(
  "expenses/fetchCategories",
  "categories",
  expensesService.getCategories,
  "Unable to load expense categories.",
);

export const fetchExpenseParties = createCollectionFetchThunk(
  "expenses/fetchParties",
  "parties",
  expensesService.getParties,
  "Unable to load expense parties.",
);

export const fetchExpenseEntries = createCollectionFetchThunk(
  "expenses/fetchEntries",
  "entries",
  expensesService.getEntries,
  "Unable to load expense entries.",
);

export const fetchCashbookEntries = createCollectionFetchThunk(
  "expenses/fetchCashbook",
  "cashbook",
  expensesService.getCashbook,
  "Unable to load cashbook transactions.",
);

export const fetchExpenseCategoryById = createAsyncThunk(
  "expenses/fetchCategoryById",
  async (categoryId, { rejectWithValue }) => {
    try {
      return await expensesService.getCategoryById(categoryId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the expense category."),
      );
    }
  },
);

export const createExpenseCategoryRecord = createAsyncThunk(
  "expenses/createCategory",
  async (payload, { rejectWithValue }) => {
    try {
      return await expensesService.createCategory(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the expense category."),
      );
    }
  },
);

export const updateExpenseCategoryRecord = createAsyncThunk(
  "expenses/updateCategory",
  async ({ categoryId, payload }, { rejectWithValue }) => {
    try {
      return await expensesService.updateCategory(categoryId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the expense category."),
      );
    }
  },
);

export const updateExpenseCategoryRecordStatus = createAsyncThunk(
  "expenses/updateCategoryStatus",
  async ({ categoryId, payload }, { rejectWithValue }) => {
    try {
      return await expensesService.updateCategoryStatus(categoryId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the expense category status."),
      );
    }
  },
);

export const deactivateExpenseCategoryRecord = createAsyncThunk(
  "expenses/deactivateCategory",
  async (categoryId, { rejectWithValue }) => {
    try {
      return await expensesService.deactivateCategory(categoryId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to deactivate the expense category."),
      );
    }
  },
);

export const fetchExpensePartyById = createAsyncThunk(
  "expenses/fetchPartyById",
  async (partyId, { rejectWithValue }) => {
    try {
      return await expensesService.getPartyById(partyId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the expense party."),
      );
    }
  },
);

export const createExpensePartyRecord = createAsyncThunk(
  "expenses/createParty",
  async (payload, { rejectWithValue }) => {
    try {
      return await expensesService.createParty(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the expense party."),
      );
    }
  },
);

export const updateExpensePartyRecord = createAsyncThunk(
  "expenses/updateParty",
  async ({ partyId, payload }, { rejectWithValue }) => {
    try {
      return await expensesService.updateParty(partyId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the expense party."),
      );
    }
  },
);

export const updateExpensePartyRecordStatus = createAsyncThunk(
  "expenses/updatePartyStatus",
  async ({ partyId, payload }, { rejectWithValue }) => {
    try {
      return await expensesService.updatePartyStatus(partyId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the expense party status."),
      );
    }
  },
);

export const deactivateExpensePartyRecord = createAsyncThunk(
  "expenses/deactivateParty",
  async (partyId, { rejectWithValue }) => {
    try {
      return await expensesService.deactivateParty(partyId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to deactivate the expense party."),
      );
    }
  },
);

export const fetchExpenseEntryById = createAsyncThunk(
  "expenses/fetchEntryById",
  async (expenseId, { rejectWithValue }) => {
    try {
      return await expensesService.getEntryById(expenseId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the expense entry."),
      );
    }
  },
);

export const createExpenseEntryRecord = createAsyncThunk(
  "expenses/createEntry",
  async (payload, { rejectWithValue }) => {
    try {
      return await expensesService.createEntry(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the expense entry."),
      );
    }
  },
);

export const updateExpenseEntryRecord = createAsyncThunk(
  "expenses/updateEntry",
  async ({ expenseId, payload }, { rejectWithValue }) => {
    try {
      return await expensesService.updateEntry(expenseId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the expense entry."),
      );
    }
  },
);

export const updateExpenseEntryRecordStatus = createAsyncThunk(
  "expenses/updateEntryStatus",
  async ({ expenseId, payload }, { rejectWithValue }) => {
    try {
      return await expensesService.updateEntryStatus(expenseId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the expense entry status."),
      );
    }
  },
);

export const deactivateExpenseEntryRecord = createAsyncThunk(
  "expenses/deactivateEntry",
  async (expenseId, { rejectWithValue }) => {
    try {
      return await expensesService.deactivateEntry(expenseId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to cancel the expense entry."),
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

const expensesSlice = createSlice({
  name: "expenses",
  initialState,
  reducers: {
    setExpenseCollectionFilters(state, action) {
      const { bucket, filters } = action.payload;
      state[bucket].filters = {
        ...state[bucket].filters,
        ...filters,
      };
      state[bucket].pagination.page = 1;
    },
    setExpenseCollectionPage(state, action) {
      const { bucket, page } = action.payload;
      state[bucket].pagination.page = page;
    },
    setExpenseCollectionPageSize(state, action) {
      const { bucket, limit } = action.payload;
      state[bucket].pagination.limit = limit;
      state[bucket].pagination.page = 1;
    },
    clearExpenseSelection(state, action) {
      const bucket = action.payload;
      state[bucket].selectedRecord = null;
      state[bucket].detailStatus = "idle";
    },
    clearExpensesError(state) {
      state.summary.error = null;
      state.categories.error = null;
      state.parties.error = null;
      state.entries.error = null;
      state.cashbook.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExpensesSummary.pending, (state) => {
        state.summary.status = "loading";
        state.summary.error = null;
      })
      .addCase(fetchExpensesSummary.fulfilled, (state, action) => {
        state.summary.status = "succeeded";
        state.summary.data = action.payload;
      })
      .addCase(fetchExpensesSummary.rejected, (state, action) => {
        state.summary.status = "failed";
        state.summary.error = action.payload;
      })
      .addCase(fetchExpenseCategories.pending, (state) => {
        setCollectionListLoading(state, "categories", "listStatus");
      })
      .addCase(fetchExpenseCategories.fulfilled, (state, action) => {
        state.categories.listStatus = "succeeded";
        applyPaginatedResult(state.categories, action.payload);
      })
      .addCase(fetchExpenseCategories.rejected, (state, action) => {
        setCollectionError(state, "categories", "listStatus", action.payload);
      })
      .addCase(fetchExpenseCategoryById.pending, (state) => {
        setCollectionListLoading(state, "categories", "detailStatus");
      })
      .addCase(fetchExpenseCategoryById.fulfilled, (state, action) => {
        state.categories.detailStatus = "succeeded";
        state.categories.selectedRecord = action.payload;
      })
      .addCase(fetchExpenseCategoryById.rejected, (state, action) => {
        setCollectionError(state, "categories", "detailStatus", action.payload);
      })
      .addCase(createExpenseCategoryRecord.pending, (state) => {
        setCollectionListLoading(state, "categories", "mutationStatus");
      })
      .addCase(createExpenseCategoryRecord.fulfilled, (state, action) => {
        state.categories.mutationStatus = "succeeded";
        state.categories.selectedRecord = action.payload;
        state.categories.list = [action.payload, ...state.categories.list];
      })
      .addCase(createExpenseCategoryRecord.rejected, (state, action) => {
        setCollectionError(state, "categories", "mutationStatus", action.payload);
      })
      .addCase(updateExpenseCategoryRecord.pending, (state) => {
        setCollectionListLoading(state, "categories", "mutationStatus");
      })
      .addCase(updateExpenseCategoryRecord.fulfilled, (state, action) => {
        state.categories.mutationStatus = "succeeded";
        syncCollectionRecord(state.categories, action.payload);
      })
      .addCase(updateExpenseCategoryRecord.rejected, (state, action) => {
        setCollectionError(state, "categories", "mutationStatus", action.payload);
      })
      .addCase(updateExpenseCategoryRecordStatus.pending, (state) => {
        setCollectionListLoading(state, "categories", "mutationStatus");
      })
      .addCase(updateExpenseCategoryRecordStatus.fulfilled, (state, action) => {
        state.categories.mutationStatus = "succeeded";
        syncCollectionRecord(state.categories, action.payload);
      })
      .addCase(updateExpenseCategoryRecordStatus.rejected, (state, action) => {
        setCollectionError(state, "categories", "mutationStatus", action.payload);
      })
      .addCase(deactivateExpenseCategoryRecord.pending, (state) => {
        setCollectionListLoading(state, "categories", "mutationStatus");
      })
      .addCase(deactivateExpenseCategoryRecord.fulfilled, (state, action) => {
        state.categories.mutationStatus = "succeeded";
        syncCollectionRecord(state.categories, action.payload);
      })
      .addCase(deactivateExpenseCategoryRecord.rejected, (state, action) => {
        setCollectionError(state, "categories", "mutationStatus", action.payload);
      })
      .addCase(fetchExpenseParties.pending, (state) => {
        setCollectionListLoading(state, "parties", "listStatus");
      })
      .addCase(fetchExpenseParties.fulfilled, (state, action) => {
        state.parties.listStatus = "succeeded";
        applyPaginatedResult(state.parties, action.payload);
      })
      .addCase(fetchExpenseParties.rejected, (state, action) => {
        setCollectionError(state, "parties", "listStatus", action.payload);
      })
      .addCase(fetchExpensePartyById.pending, (state) => {
        setCollectionListLoading(state, "parties", "detailStatus");
      })
      .addCase(fetchExpensePartyById.fulfilled, (state, action) => {
        state.parties.detailStatus = "succeeded";
        state.parties.selectedRecord = action.payload;
      })
      .addCase(fetchExpensePartyById.rejected, (state, action) => {
        setCollectionError(state, "parties", "detailStatus", action.payload);
      })
      .addCase(createExpensePartyRecord.pending, (state) => {
        setCollectionListLoading(state, "parties", "mutationStatus");
      })
      .addCase(createExpensePartyRecord.fulfilled, (state, action) => {
        state.parties.mutationStatus = "succeeded";
        state.parties.selectedRecord = action.payload;
        state.parties.list = [action.payload, ...state.parties.list];
      })
      .addCase(createExpensePartyRecord.rejected, (state, action) => {
        setCollectionError(state, "parties", "mutationStatus", action.payload);
      })
      .addCase(updateExpensePartyRecord.pending, (state) => {
        setCollectionListLoading(state, "parties", "mutationStatus");
      })
      .addCase(updateExpensePartyRecord.fulfilled, (state, action) => {
        state.parties.mutationStatus = "succeeded";
        syncCollectionRecord(state.parties, action.payload);
      })
      .addCase(updateExpensePartyRecord.rejected, (state, action) => {
        setCollectionError(state, "parties", "mutationStatus", action.payload);
      })
      .addCase(updateExpensePartyRecordStatus.pending, (state) => {
        setCollectionListLoading(state, "parties", "mutationStatus");
      })
      .addCase(updateExpensePartyRecordStatus.fulfilled, (state, action) => {
        state.parties.mutationStatus = "succeeded";
        syncCollectionRecord(state.parties, action.payload);
      })
      .addCase(updateExpensePartyRecordStatus.rejected, (state, action) => {
        setCollectionError(state, "parties", "mutationStatus", action.payload);
      })
      .addCase(deactivateExpensePartyRecord.pending, (state) => {
        setCollectionListLoading(state, "parties", "mutationStatus");
      })
      .addCase(deactivateExpensePartyRecord.fulfilled, (state, action) => {
        state.parties.mutationStatus = "succeeded";
        syncCollectionRecord(state.parties, action.payload);
      })
      .addCase(deactivateExpensePartyRecord.rejected, (state, action) => {
        setCollectionError(state, "parties", "mutationStatus", action.payload);
      })
      .addCase(fetchExpenseEntries.pending, (state) => {
        setCollectionListLoading(state, "entries", "listStatus");
      })
      .addCase(fetchExpenseEntries.fulfilled, (state, action) => {
        state.entries.listStatus = "succeeded";
        applyPaginatedResult(state.entries, action.payload);
      })
      .addCase(fetchExpenseEntries.rejected, (state, action) => {
        setCollectionError(state, "entries", "listStatus", action.payload);
      })
      .addCase(fetchExpenseEntryById.pending, (state) => {
        setCollectionListLoading(state, "entries", "detailStatus");
      })
      .addCase(fetchExpenseEntryById.fulfilled, (state, action) => {
        state.entries.detailStatus = "succeeded";
        state.entries.selectedRecord = action.payload;
      })
      .addCase(fetchExpenseEntryById.rejected, (state, action) => {
        setCollectionError(state, "entries", "detailStatus", action.payload);
      })
      .addCase(createExpenseEntryRecord.pending, (state) => {
        setCollectionListLoading(state, "entries", "mutationStatus");
      })
      .addCase(createExpenseEntryRecord.fulfilled, (state, action) => {
        state.entries.mutationStatus = "succeeded";
        state.entries.selectedRecord = action.payload;
        state.entries.list = [action.payload, ...state.entries.list];
      })
      .addCase(createExpenseEntryRecord.rejected, (state, action) => {
        setCollectionError(state, "entries", "mutationStatus", action.payload);
      })
      .addCase(updateExpenseEntryRecord.pending, (state) => {
        setCollectionListLoading(state, "entries", "mutationStatus");
      })
      .addCase(updateExpenseEntryRecord.fulfilled, (state, action) => {
        state.entries.mutationStatus = "succeeded";
        syncCollectionRecord(state.entries, action.payload);
      })
      .addCase(updateExpenseEntryRecord.rejected, (state, action) => {
        setCollectionError(state, "entries", "mutationStatus", action.payload);
      })
      .addCase(updateExpenseEntryRecordStatus.pending, (state) => {
        setCollectionListLoading(state, "entries", "mutationStatus");
      })
      .addCase(updateExpenseEntryRecordStatus.fulfilled, (state, action) => {
        state.entries.mutationStatus = "succeeded";
        syncCollectionRecord(state.entries, action.payload);
      })
      .addCase(updateExpenseEntryRecordStatus.rejected, (state, action) => {
        setCollectionError(state, "entries", "mutationStatus", action.payload);
      })
      .addCase(deactivateExpenseEntryRecord.pending, (state) => {
        setCollectionListLoading(state, "entries", "mutationStatus");
      })
      .addCase(deactivateExpenseEntryRecord.fulfilled, (state, action) => {
        state.entries.mutationStatus = "succeeded";
        syncCollectionRecord(state.entries, action.payload);
      })
      .addCase(deactivateExpenseEntryRecord.rejected, (state, action) => {
        setCollectionError(state, "entries", "mutationStatus", action.payload);
      })
      .addCase(fetchCashbookEntries.pending, (state) => {
        setCollectionListLoading(state, "cashbook", "listStatus");
      })
      .addCase(fetchCashbookEntries.fulfilled, (state, action) => {
        state.cashbook.listStatus = "succeeded";
        applyPaginatedResult(state.cashbook, action.payload);
      })
      .addCase(fetchCashbookEntries.rejected, (state, action) => {
        setCollectionError(state, "cashbook", "listStatus", action.payload);
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addCase(clearSession, () => initialState);
  },
});

export const {
  clearExpenseSelection,
  clearExpensesError,
  setExpenseCollectionFilters,
  setExpenseCollectionPage,
  setExpenseCollectionPageSize,
} = expensesSlice.actions;

export default expensesSlice.reducer;
