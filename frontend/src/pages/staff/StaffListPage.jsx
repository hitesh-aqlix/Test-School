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
import StaffFiltersBar from "../../features/staff/components/StaffFiltersBar";
import StaffStatusChip from "../../features/staff/components/StaffStatusChip";
import {
  defaultStaffFilters,
  recordStatusOptions,
} from "../../features/staff/staffHelpers";
import {
  clearStaffError,
  deactivateStaffRecord,
  fetchStaff,
  setStaffFilters,
  setStaffPage,
  setStaffPageSize,
} from "../../features/staff/staffSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatDate, formatFullName } from "../../utils/formatting";

const SectionTitle = ({ title, subtitle }) => (
  <Stack spacing={0.5}>
    <Typography variant="h6">{title}</Typography>
    <Typography variant="body2" color="text.secondary">
      {subtitle}
    </Typography>
  </Stack>
);

const StaffListPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState(defaultStaffFilters.search);
  const [staffPendingAction, setStaffPendingAction] = useState(null);
  const {
    list,
    listStatus,
    mutationStatus,
    filters,
    pagination,
    error,
  } = useAppSelector((state) => state.staff);

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(setStaffFilters({ search: searchValue }));
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchStaff());
  }, [
    dispatch,
    filters.department,
    filters.designation,
    filters.search,
    filters.status,
    pagination.limit,
    pagination.page,
  ]);

  useEffect(
    () => () => {
      dispatch(clearStaffError());
    },
    [dispatch],
  );

  const handleFilterChange = (key, value) => {
    dispatch(setStaffFilters({ [key]: value }));
  };

  const handleReset = () => {
    setSearchValue(defaultStaffFilters.search);
    dispatch(setStaffFilters(defaultStaffFilters));
  };

  const columns = [
    {
      key: "staff",
      label: "Staff member",
      render: (_value, row) => (
        <Stack spacing={0.5}>
          <Typography variant="subtitle2">{row.staff}</Typography>
          <Typography variant="body2" color="text.secondary">
            Employee code: {row.employeeCode}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "assignment",
      label: "Assignment",
      render: (_value, row) => (
        <Stack spacing={0.5}>
          <Typography variant="body2">{row.designation}</Typography>
          <Typography variant="body2" color="text.secondary">
            {row.department}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "contact",
      label: "Contact",
      render: (_value, row) => (
        <Stack spacing={0.5}>
          <Typography variant="body2">{row.email}</Typography>
          <Typography variant="body2" color="text.secondary">
            {row.phoneNumber}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "joiningDate",
      label: "Joining date",
      render: (value) => formatDate(value),
    },
    {
      key: "status",
      label: "Status",
      render: (value) => <StaffStatusChip value={value} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (_value, row) => {
        const actions = [
          {
            label: "View profile",
            onClick: () => navigate(`${page.basePath}/${row.id}`),
          },
          {
            label: "Edit staff",
            onClick: () => navigate(`${page.basePath}/${row.id}/edit`),
          },
        ];

        if (row.status !== "inactive") {
          actions.push({
            label: "Deactivate",
            onClick: () => setStaffPendingAction(row),
            color: "error",
          });
        }

        return <RowActionMenu actions={actions} />;
      },
    },
  ];

  const rows = list.map((staff) => ({
    id: staff.id,
    staff: formatFullName(
      staff.basicProfile?.firstName,
      staff.basicProfile?.middleName,
      staff.basicProfile?.lastName,
    ),
    employeeCode: staff.employmentInfo?.employeeCode,
    department: staff.employmentInfo?.department,
    designation: staff.employmentInfo?.designation,
    email: staff.contactInfo?.email,
    phoneNumber: staff.contactInfo?.phoneNumber,
    joiningDate: staff.employmentInfo?.joiningDate,
    status: staff.status,
  }));

  const activeFilterLabel =
    recordStatusOptions.find((option) => option.value === filters.status)?.label ??
    "All records";

  const handleDeactivateStaff = async () => {
    if (!staffPendingAction) {
      return;
    }

    try {
      await dispatch(deactivateStaffRecord(staffPendingAction.id)).unwrap();
      setStaffPendingAction(null);
      dispatch(fetchStaff());
    } catch {
      // The slice already captures and exposes the API error.
    }
  };

  if (listStatus === "loading" && list.length === 0) {
    return <FullScreenLoader message="Loading staff directory..." />;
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

      <StaffFiltersBar
        filters={filters}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onFilterChange={handleFilterChange}
        onReset={handleReset}
        onAddStaff={() => navigate(`${page.basePath}/new`)}
      />

      <Paper sx={{ borderRadius: 5, overflow: "hidden" }}>
        {listStatus === "loading" ? <LinearProgress /> : null}
        <Stack spacing={2} sx={{ p: { xs: 2.5, md: 3 } }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            spacing={1}
          >
            <SectionTitle
              title="Staff directory"
              subtitle="Manage employee profiles, employment metadata, contact information, and active status from one place."
            />
            <Typography variant="body2" color="text.secondary">
              Page {pagination.page} of {pagination.totalPages}
            </Typography>
          </Stack>

          <AppDataTable
            columns={columns}
            rows={rows}
            emptyState="No staff records match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(setStaffPage(nextPage + 1))
            }
            onRowsPerPageChange={(event) => {
              dispatch(setStaffPageSize(Number(event.target.value)));
            }}
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>

      <AppDialog
        open={Boolean(staffPendingAction)}
        title="Deactivate staff record?"
        description="The staff profile will remain available for audit and historical reporting, but it will be marked inactive."
        confirmText={mutationStatus === "loading" ? "Deactivating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setStaffPendingAction(null)}
        onConfirm={handleDeactivateStaff}
      >
        {staffPendingAction ? (
          <Typography variant="body2">
            {staffPendingAction.staff} will be moved to an inactive status.
          </Typography>
        ) : null}
      </AppDialog>
    </Stack>
  );
};

export default StaffListPage;
