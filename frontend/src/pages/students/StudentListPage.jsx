import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  LinearProgress,
  Paper,
  Stack,
  TablePagination,
  Typography,
} from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import AppDialog from "../../components/dialogs/AppDialog";
import AppDataTable from "../../components/tables/AppDataTable";
import RowActionMenu from "../../components/tables/RowActionMenu";
import {
  canCreateStudents,
  canDeleteStudents,
  canEditStudents,
} from "../../features/students/studentAccess";
import StudentFiltersBar from "../../features/students/components/StudentFiltersBar";
import StudentStatusChip from "../../features/students/components/StudentStatusChip";
import {
  defaultStudentFilters,
  recordStatusOptions,
} from "../../features/students/studentHelpers";
import {
  clearStudentError,
  deactivateStudentRecord,
  fetchStudents,
  setStudentFilters,
  setStudentPage,
  setStudentPageSize,
} from "../../features/students/studentsSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatDate, formatFullName } from "../../utils/formatting";

const BoxlessTitle = ({ title, subtitle }) => (
  <Stack spacing={0.5}>
    <Typography variant="h6">{title}</Typography>
    <Typography variant="body2" color="text.secondary">
      {subtitle}
    </Typography>
  </Stack>
);

const StudentListPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchValue, setSearchValue] = useState(defaultStudentFilters.search);
  const [studentPendingAction, setStudentPendingAction] = useState(null);
  const {
    list,
    listStatus,
    mutationStatus,
    filters,
    pagination,
    error,
  } = useAppSelector((state) => state.students);

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(setStudentFilters({ search: searchValue }));
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchStudents());
  }, [
    dispatch,
    filters.academicYear,
    filters.className,
    filters.search,
    filters.section,
    filters.status,
    filters.studentStatus,
    pagination.limit,
    pagination.page,
  ]);

  useEffect(
    () => () => {
      dispatch(clearStudentError());
    },
    [dispatch],
  );

  const handleFilterChange = (key, value) => {
    dispatch(setStudentFilters({ [key]: value }));
  };

  const handleReset = () => {
    setSearchValue(defaultStudentFilters.search);
    dispatch(setStudentFilters(defaultStudentFilters));
  };

  const openStudentProfile = (studentId) => {
    navigate(`${page.basePath}/${studentId}`);
  };

  const openStudentEditor = (studentId) => {
    navigate(`${page.basePath}/${studentId}/edit`);
  };

  const columns = [
    {
      key: "student",
      label: "Student",
      render: (_value, row) => (
        <Stack spacing={0.5}>
          <Typography variant="subtitle2">{row.student}</Typography>
          <Typography variant="body2" color="text.secondary">
            Admission #{row.admissionNumber}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "classSection",
      label: "Academic",
      render: (_value, row) => (
        <Stack spacing={0.5}>
          <Typography variant="body2">{row.classSection}</Typography>
          <Typography variant="body2" color="text.secondary">
            Roll no: {row.rollNumber || "Not assigned"}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "guardian",
      label: "Guardian",
      render: (_value, row) => (
        <Stack spacing={0.5}>
          <Typography variant="body2">{row.guardian}</Typography>
          <Typography variant="body2" color="text.secondary">
            {row.guardianPhone}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "admissionDate",
      label: "Admission Date",
      render: (value) => formatDate(value),
    },
    {
      key: "studentStatus",
      label: "Status",
      render: (_value, row) => (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <StudentStatusChip value={row.status} />
          <StudentStatusChip value={row.studentStatus} variant="outlined" />
        </Stack>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (_value, row) => {
        const actions = [
          {
            label: "View profile",
            onClick: () => openStudentProfile(row.id),
          },
        ];

        if (canEditStudents(user)) {
          actions.push({
            label: "Edit student",
            onClick: () => openStudentEditor(row.id),
          });
        }

        if (canDeleteStudents(user) && row.status !== "inactive") {
          actions.push({
            label: "Deactivate",
            onClick: () => setStudentPendingAction(row),
            color: "error",
          });
        }

        return <RowActionMenu actions={actions} />;
      },
    },
  ];

  const rows = list.map((student) => ({
    id: student.id,
    student: formatFullName(
      student.basicProfile?.firstName,
      student.basicProfile?.middleName,
      student.basicProfile?.lastName,
    ),
    admissionNumber: student.academicInfo?.admissionNumber,
    classSection: formatFullName(
      student.academicInfo?.className,
      student.academicInfo?.section ? `(${student.academicInfo.section})` : "",
    ),
    rollNumber: student.academicInfo?.rollNumber,
    guardian: formatFullName(
      student.guardianInfo?.primaryGuardian?.firstName,
      student.guardianInfo?.primaryGuardian?.lastName,
    ),
    guardianPhone: student.guardianInfo?.primaryGuardian?.phoneNumber || "No phone",
    admissionDate: student.academicInfo?.admissionDate,
    status: student.status,
    studentStatus: student.studentStatus,
  }));

  const activeFilterLabel =
    recordStatusOptions.find((option) => option.value === filters.status)?.label ??
    "All records";

  const handleDeactivateStudent = async () => {
    if (!studentPendingAction) {
      return;
    }

    try {
      await dispatch(deactivateStudentRecord(studentPendingAction.id)).unwrap();
      setStudentPendingAction(null);
      dispatch(fetchStudents());
    } catch {
      // The slice already captures and exposes the API error.
    }
  };

  if (listStatus === "loading" && list.length === 0) {
    return <FullScreenLoader message="Loading student register..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel={`${pagination.total} records | ${activeFilterLabel}`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <StudentFiltersBar
        filters={filters}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onFilterChange={handleFilterChange}
        onReset={handleReset}
        onAddStudent={() => navigate(`${page.basePath}/new`)}
        canCreate={canCreateStudents(user)}
      />

      <Paper sx={{ borderRadius: 5, overflow: "hidden" }}>
        {listStatus === "loading" ? <LinearProgress /> : null}
        <Stack spacing={2} sx={{ p: { xs: 2.5, md: 3 } }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            spacing={1}
          >
            <BoxlessTitle
              title="Student register"
              subtitle="Admissions, academic mapping, contact data, and lifecycle status are all surfaced here for fast operations."
            />
            <Typography variant="body2" color="text.secondary">
              Page {pagination.page} of {pagination.totalPages}
            </Typography>
          </Stack>

          <AppDataTable
            columns={columns}
            rows={rows}
            emptyState="No student records match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(setStudentPage(nextPage + 1))
            }
            onRowsPerPageChange={(event) => {
              dispatch(setStudentPageSize(Number(event.target.value)));
            }}
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>

      <AppDialog
        open={Boolean(studentPendingAction)}
        title="Deactivate student record?"
        description="The record will remain in the system for audit and reporting, but it will be marked inactive."
        confirmText={mutationStatus === "loading" ? "Deactivating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setStudentPendingAction(null)}
        onConfirm={handleDeactivateStudent}
      >
        {studentPendingAction ? (
          <Typography variant="body2">
            {studentPendingAction.student} will be moved to an inactive status.
          </Typography>
        ) : null}
      </AppDialog>
    </Stack>
  );
};

export default StudentListPage;
