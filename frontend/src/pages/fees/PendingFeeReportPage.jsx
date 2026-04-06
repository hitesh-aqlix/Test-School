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

import AppDataTable from "../../components/tables/AppDataTable";
import PageHero from "../../components/common/PageHero";
import { canCollectFees } from "../../features/fees/feesAccess";
import FeesFiltersBar from "../../features/fees/components/FeesFiltersBar";
import FeeStatusChip from "../../features/fees/components/FeeStatusChip";
import {
  defaultPendingFeeFilters,
  feePaymentStatusOptions,
  formatCurrency,
} from "../../features/fees/feesHelpers";
import {
  fetchPendingFeeAssignments,
  setPendingFeeFilters,
  setPendingFeePage,
  setPendingFeePageSize,
} from "../../features/fees/feesSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatDate } from "../../utils/formatting";

const PendingFeeReportPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchValue, setSearchValue] = useState(defaultPendingFeeFilters.search);
  const bucket = useAppSelector((state) => state.fees.pending);
  const { list, listStatus, filters, pagination, error } = bucket;
  const canCollect = canCollectFees(user);

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(setPendingFeeFilters({ search: searchValue }));
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchPendingFeeAssignments());
  }, [
    dispatch,
    filters.search,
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
              Due {formatDate(row.dueDate)}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "outstanding",
        label: "Outstanding",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{formatCurrency(row.balanceAmount)}</Typography>
            <Typography variant="body2" color="text.secondary">
              Payable {formatCurrency(row.payableAmount)}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "paymentStatus",
        label: "Status",
        render: (value) => <FeeStatusChip value={value} />,
      },
      {
        key: "actions",
        label: "Actions",
        render: (_value, row) => (
          <Stack direction="row" spacing={1}>
            <Typography
              component="button"
              type="button"
              onClick={() => navigate(`${page.basePath}/ledger/${row.studentId}`)}
              style={{
                background: "none",
                border: "none",
                padding: 0,
                cursor: "pointer",
                color: "#0e2058",
              }}
            >
              Ledger
            </Typography>
            {canCollect ? (
              <Typography
                component="button"
                type="button"
                onClick={() =>
                  navigate(`${page.basePath}/collect`, {
                    state: { assignmentId: row.id },
                  })
                }
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  color: "#ff8c1a",
                }}
              >
                Collect
              </Typography>
            ) : null}
          </Stack>
        ),
      },
    ],
    [canCollect, navigate, page.basePath],
  );

  const handleReset = () => {
    setSearchValue(defaultPendingFeeFilters.search);
    dispatch(setPendingFeeFilters(defaultPendingFeeFilters));
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Pending Fee Report"
        subtitle="Focus on student assignments that still carry an outstanding balance."
        chipLabel={`${pagination.total} pending records`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <FeesFiltersBar
        title="Pending dues filters"
        description="Review pending balances by student, academic year, class, section, and payment state."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onReset={handleReset}
        filters={[
          {
            key: "academicYear",
            label: "Academic Year",
            value: filters.academicYear,
            onChange: (value) => dispatch(setPendingFeeFilters({ academicYear: value })),
          },
          {
            key: "className",
            label: "Class",
            value: filters.className,
            onChange: (value) => dispatch(setPendingFeeFilters({ className: value })),
          },
          {
            key: "section",
            label: "Section",
            value: filters.section,
            onChange: (value) => dispatch(setPendingFeeFilters({ section: value })),
            sx: { maxWidth: { xs: "100%", md: 150 } },
          },
          {
            key: "paymentStatus",
            label: "Payment State",
            value: filters.paymentStatus,
            options: feePaymentStatusOptions,
            onChange: (value) => dispatch(setPendingFeeFilters({ paymentStatus: value })),
            sx: { maxWidth: { xs: "100%", md: 190 } },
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
              outstanding: record.balanceAmount,
            }))}
            emptyState="No pending dues match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(setPendingFeePage(nextPage + 1))
            }
            onRowsPerPageChange={(event) =>
              dispatch(setPendingFeePageSize(Number(event.target.value)))
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>
    </Stack>
  );
};

export default PendingFeeReportPage;
