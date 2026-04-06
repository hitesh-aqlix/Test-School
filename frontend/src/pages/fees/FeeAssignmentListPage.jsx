import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  LinearProgress,
  Paper,
  Stack,
  TablePagination,
  Typography,
} from "@mui/material";

import AppDialog from "../../components/dialogs/AppDialog";
import AppDataTable from "../../components/tables/AppDataTable";
import RowActionMenu from "../../components/tables/RowActionMenu";
import PageHero from "../../components/common/PageHero";
import { canAssignFees, canCollectFees } from "../../features/fees/feesAccess";
import FeesFiltersBar from "../../features/fees/components/FeesFiltersBar";
import FeeStatusChip from "../../features/fees/components/FeeStatusChip";
import {
  defaultFeeAssignmentFilters,
  feePaymentStatusOptions,
  feeStatusOptions,
  formatCurrency,
} from "../../features/fees/feesHelpers";
import {
  deactivateFeeAssignmentRecord,
  fetchFeeAssignments,
  setFeeAssignmentFilters,
  setFeeAssignmentPage,
  setFeeAssignmentPageSize,
  updateFeeAssignmentRecordStatus,
} from "../../features/fees/feesSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import useAuth from "../../hooks/useAuth";
import { formatDate } from "../../utils/formatting";

const FeeAssignmentListPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchValue, setSearchValue] = useState(defaultFeeAssignmentFilters.search);
  const [pendingRecord, setPendingRecord] = useState(null);
  const bucket = useAppSelector((state) => state.fees.assignments);
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;
  const canManageAssignments = canAssignFees(user);
  const canCollect = canCollectFees(user);

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(setFeeAssignmentFilters({ search: searchValue }));
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchFeeAssignments());
  }, [
    dispatch,
    filters.search,
    filters.status,
    filters.paymentStatus,
    filters.academicYear,
    filters.className,
    filters.section,
    pagination.page,
    pagination.limit,
  ]);

  const columns = useMemo(
    () => [
      {
        key: "student",
        label: "Student",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.studentSnapshot?.fullName}</Typography>
            <Typography variant="body2" color="text.secondary">
              Admission #{row.studentSnapshot?.admissionNumber}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "assignment",
        label: "Assignment",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{row.assignmentLabel}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.academicYear} | Due {formatDate(row.dueDate)}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "totals",
        label: "Amounts",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">
              Payable: {formatCurrency(row.payableAmount)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Balance: {formatCurrency(row.balanceAmount)}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "status",
        label: "Status",
        render: (_value, row) => (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <FeeStatusChip value={row.status} variant="outlined" />
            <FeeStatusChip value={row.paymentStatus} />
          </Stack>
        ),
      },
      {
        key: "actions",
        label: "Actions",
        render: (_value, row) => {
          const actions = [
            {
              label: "View student ledger",
              onClick: () => navigate(`${page.basePath}/ledger/${row.studentId}`),
            },
          ];

          if (canCollect && row.balanceAmount > 0 && row.status === "active") {
            actions.push({
              label: "Collect payment",
              onClick: () =>
                navigate(`${page.basePath}/collect`, {
                  state: {
                    assignmentId: row.id,
                  },
                }),
            });
          }

          if (canManageAssignments) {
            actions.push({
              label: "Edit assignment",
              onClick: () => navigate(`${page.basePath}/assignments/${row.id}/edit`),
            });
            actions.push(
              row.status === "inactive"
                ? {
                    label: "Reactivate",
                    onClick: () =>
                      dispatch(
                        updateFeeAssignmentRecordStatus({
                          assignmentId: row.id,
                          payload: { status: "active" },
                        }),
                      ),
                  }
                : {
                    label: "Deactivate",
                    color: "error",
                    onClick: () => setPendingRecord(row),
                  },
            );
          }

          return <RowActionMenu actions={actions} />;
        },
      },
    ],
    [canCollect, canManageAssignments, dispatch, navigate, page.basePath],
  );

  const handleReset = () => {
    setSearchValue(defaultFeeAssignmentFilters.search);
    dispatch(setFeeAssignmentFilters(defaultFeeAssignmentFilters));
  };

  const handleDeactivate = async () => {
    if (!pendingRecord) {
      return;
    }

    try {
      await dispatch(deactivateFeeAssignmentRecord(pendingRecord.id)).unwrap();
      setPendingRecord(null);
    } catch {
      // The slice exposes the API error.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Fee Assignments"
        subtitle="Review student-wise fee ledgers, academic-year mappings, balances, and collection readiness."
        chipLabel={`${pagination.total} assignments`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <FeesFiltersBar
        title="Assignment directory"
        description="Filter assignments by academic year, class, status, or payment state before collecting or following up on dues."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onReset={handleReset}
        onAdd={canManageAssignments ? () => navigate(`${page.basePath}/assignments/new`) : null}
        addLabel="Assign Fee"
        filters={[
          {
            key: "academicYear",
            label: "Academic Year",
            value: filters.academicYear,
            onChange: (value) => dispatch(setFeeAssignmentFilters({ academicYear: value })),
          },
          {
            key: "className",
            label: "Class",
            value: filters.className,
            onChange: (value) => dispatch(setFeeAssignmentFilters({ className: value })),
          },
          {
            key: "section",
            label: "Section",
            value: filters.section,
            onChange: (value) => dispatch(setFeeAssignmentFilters({ section: value })),
            sx: { maxWidth: { xs: "100%", md: 150 } },
          },
          {
            key: "paymentStatus",
            label: "Payment State",
            value: filters.paymentStatus,
            options: feePaymentStatusOptions,
            onChange: (value) => dispatch(setFeeAssignmentFilters({ paymentStatus: value })),
            sx: { maxWidth: { xs: "100%", md: 190 } },
          },
          {
            key: "status",
            label: "Status",
            value: filters.status,
            options: feeStatusOptions,
            onChange: (value) => dispatch(setFeeAssignmentFilters({ status: value })),
            sx: { maxWidth: { xs: "100%", md: 170 } },
          },
        ]}
      />

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        {listStatus === "loading" ? <LinearProgress /> : null}
        <Stack spacing={2} sx={{ p: { xs: 2.25, md: 3 } }}>
          <AppDataTable
            columns={columns}
            rows={list.map((record) => ({
              ...record,
              student: record.studentSnapshot?.fullName,
              assignment: record.assignmentLabel,
              totals: record.payableAmount,
            }))}
            emptyState="No fee assignments match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(setFeeAssignmentPage(nextPage + 1))
            }
            onRowsPerPageChange={(event) =>
              dispatch(setFeeAssignmentPageSize(Number(event.target.value)))
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>

      <AppDialog
        open={Boolean(pendingRecord)}
        title="Deactivate fee assignment?"
        description="The assignment will remain in audit history and can be reactivated later if needed."
        confirmText={mutationStatus === "loading" ? "Updating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setPendingRecord(null)}
        onConfirm={handleDeactivate}
      >
        {pendingRecord ? (
          <Typography variant="body2">
            {pendingRecord.assignmentLabel} for {pendingRecord.studentSnapshot?.fullName} will be marked inactive.
          </Typography>
        ) : null}
      </AppDialog>
    </Stack>
  );
};

export default FeeAssignmentListPage;
