import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { studentService } from "../../services/students/studentService";
import { getApiErrorMessage } from "../../utils/api";
import { clearSession, logout } from "../auth/authSlice";

const initialState = {
  list: [],
  selectedStudent: null,
  selfProfile: null,
  listStatus: "idle",
  detailStatus: "idle",
  mutationStatus: "idle",
  error: null,
  filters: {
    search: "",
    status: "active",
    studentStatus: "",
    className: "",
    section: "",
    academicYear: "",
  },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
};

const syncStudentRecord = (state, student) => {
  if (!student) {
    return;
  }

  const existingIndex = state.list.findIndex((item) => item.id === student.id);

  if (existingIndex >= 0) {
    state.list[existingIndex] = student;
  }

  if (state.selectedStudent?.id === student.id) {
    state.selectedStudent = student;
  }

  if (state.selfProfile?.id === student.id) {
    state.selfProfile = student;
  }
};

export const fetchStudents = createAsyncThunk(
  "students/fetchStudents",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().students;
      return await studentService.getStudents({
        ...state.filters,
        page: state.pagination.page,
        limit: state.pagination.limit,
      });
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load students."),
      );
    }
  },
);

export const fetchStudentById = createAsyncThunk(
  "students/fetchStudentById",
  async (studentId, { rejectWithValue }) => {
    try {
      return await studentService.getStudentById(studentId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load the student profile."),
      );
    }
  },
);

export const fetchMyStudentProfile = createAsyncThunk(
  "students/fetchMyStudentProfile",
  async (_, { rejectWithValue }) => {
    try {
      return await studentService.getMyStudentProfile();
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to load your student profile."),
      );
    }
  },
);

export const createStudentRecord = createAsyncThunk(
  "students/createStudent",
  async (payload, { rejectWithValue }) => {
    try {
      return await studentService.createStudent(payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to create the student record."),
      );
    }
  },
);

export const updateStudentRecord = createAsyncThunk(
  "students/updateStudent",
  async ({ studentId, payload }, { rejectWithValue }) => {
    try {
      return await studentService.updateStudent(studentId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the student record."),
      );
    }
  },
);

export const updateStudentRecordStatus = createAsyncThunk(
  "students/updateStudentStatus",
  async ({ studentId, payload }, { rejectWithValue }) => {
    try {
      return await studentService.updateStudentStatus(studentId, payload);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to update the student status."),
      );
    }
  },
);

export const deactivateStudentRecord = createAsyncThunk(
  "students/deactivateStudent",
  async (studentId, { rejectWithValue }) => {
    try {
      return await studentService.deactivateStudent(studentId);
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Unable to deactivate the student."),
      );
    }
  },
);

const studentsSlice = createSlice({
  name: "students",
  initialState,
  reducers: {
    setStudentFilters(state, action) {
      state.filters = {
        ...state.filters,
        ...action.payload,
      };
      state.pagination.page = 1;
    },
    setStudentPage(state, action) {
      state.pagination.page = action.payload;
    },
    setStudentPageSize(state, action) {
      state.pagination.limit = action.payload;
      state.pagination.page = 1;
    },
    clearSelectedStudent(state) {
      state.selectedStudent = null;
      state.detailStatus = "idle";
      state.error = null;
    },
    clearStudentError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.listStatus = "loading";
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.list = action.payload.students;
        state.pagination = {
          ...state.pagination,
          page: action.payload.meta.page,
          limit: action.payload.meta.limit,
          total: action.payload.meta.total,
          totalPages: action.payload.meta.totalPages,
        };
        state.listStatus = "succeeded";
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.listStatus = "failed";
        state.error = action.payload;
      })
      .addCase(fetchStudentById.pending, (state) => {
        state.detailStatus = "loading";
        state.error = null;
      })
      .addCase(fetchStudentById.fulfilled, (state, action) => {
        state.selectedStudent = action.payload;
        state.detailStatus = "succeeded";
      })
      .addCase(fetchStudentById.rejected, (state, action) => {
        state.detailStatus = "failed";
        state.error = action.payload;
      })
      .addCase(fetchMyStudentProfile.pending, (state) => {
        state.detailStatus = "loading";
        state.error = null;
      })
      .addCase(fetchMyStudentProfile.fulfilled, (state, action) => {
        state.selfProfile = action.payload;
        state.detailStatus = "succeeded";
      })
      .addCase(fetchMyStudentProfile.rejected, (state, action) => {
        state.detailStatus = "failed";
        state.error = action.payload;
      })
      .addCase(createStudentRecord.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(createStudentRecord.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        state.selectedStudent = action.payload;
        state.list = [action.payload, ...state.list];
        state.pagination.total += 1;
        state.pagination.totalPages = Math.max(
          Math.ceil(state.pagination.total / state.pagination.limit),
          1,
        );
      })
      .addCase(createStudentRecord.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(updateStudentRecord.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(updateStudentRecord.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        syncStudentRecord(state, action.payload);
      })
      .addCase(updateStudentRecord.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(updateStudentRecordStatus.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(updateStudentRecordStatus.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        syncStudentRecord(state, action.payload);
      })
      .addCase(deactivateStudentRecord.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(deactivateStudentRecord.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        syncStudentRecord(state, action.payload);
      })
      .addCase(updateStudentRecordStatus.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(deactivateStudentRecord.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(logout.rejected, () => initialState)
      .addCase(clearSession, () => initialState);
  },
});

export const {
  clearSelectedStudent,
  clearStudentError,
  setStudentFilters,
  setStudentPage,
  setStudentPageSize,
} = studentsSlice.actions;

export default studentsSlice.reducer;
