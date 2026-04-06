import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Alert,
  Button,
  LinearProgress,
  MenuItem,
  Paper,
  Stack,
  TablePagination,
  Typography,
} from "@mui/material";

import PageHero from "../../components/common/PageHero";
import AppDialog from "../../components/dialogs/AppDialog";
import FormTextField from "../../components/forms/FormTextField";
import AppDataTable from "../../components/tables/AppDataTable";
import { canCollectFees } from "../../features/fees/feesAccess";
import FeesFiltersBar from "../../features/fees/components/FeesFiltersBar";
import FeeStatusChip from "../../features/fees/components/FeeStatusChip";
import {
  defaultFeePaymentFilters,
  formatCurrency,
  paymentModeOptions,
} from "../../features/fees/feesHelpers";
import {
  clearSelectedFeeAssignment,
  collectFeePaymentRecord,
  fetchFeeAssignmentById,
  fetchFeePayments,
  fetchFeesSummary,
  fetchPendingFeeAssignments,
  setFeePaymentFilters,
  setFeePaymentPage,
  setFeePaymentPageSize,
} from "../../features/fees/feesSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatDate, formatDateTime } from "../../utils/formatting";

const buildPaymentForm = () => ({
  paymentDate: new Date().toISOString().slice(0, 10),
  amount: "",
  lateFeeAmount: "",
  discountAppliedAmount: "",
  paymentMode: "Cash",
  referenceNumber: "",
  remarks: "",
});

const FeeCollectionPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [searchValue, setSearchValue] = useState(defaultFeePaymentFilters.search);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [paymentForm, setPaymentForm] = useState(buildPaymentForm);
  const [formError, setFormError] = useState("");
  const payments = useAppSelector((state) => state.fees.payments);
  const pending = useAppSelector((state) => state.fees.pending);
  const summary = useAppSelector((state) => state.fees.summary);
  const assignmentBucket = useAppSelector((state) => state.fees.assignments);
  const canCollect = canCollectFees(user);

  useEffect(() => {
    setSearchValue(payments.filters.search);
  }, [payments.filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== payments.filters.search) {
        dispatch(setFeePaymentFilters({ search: searchValue }));
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, payments.filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchFeePayments());
  }, [
    dispatch,
    payments.filters.search,
    payments.filters.paymentMode,
    payments.filters.status,
    payments.filters.startDate,
    payments.filters.endDate,
    payments.pagination.page,
    payments.pagination.limit,
  ]);

  useEffect(() => {
    dispatch(fetchPendingFeeAssignments());
    dispatch(fetchFeesSummary());
  }, [dispatch, pending.pagination.page, pending.pagination.limit]);

  useEffect(() => {
    const routeAssignmentId = location.state?.assignmentId;

    if (routeAssignmentId) {
      dispatch(fetchFeeAssignmentById(routeAssignmentId));
    }

    return () => {
      dispatch(clearSelectedFeeAssignment());
    };
  }, [dispatch, location.state]);

  useEffect(() => {
    if (assignmentBucket.selectedRecord?.id) {
      setSelectedAssignment(assignmentBucket.selectedRecord);
    }
  }, [assignmentBucket.selectedRecord]);

  const paymentColumns = useMemo(
    () => [
      {
        key: "receiptNumber",
        label: "Receipt",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.receiptNumber}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.assignmentLabel}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "student",
        label: "Student",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{row.studentSnapshot?.fullName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.paymentMode} | {formatDateTime(row.paymentDate)}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "amount",
        label: "Amount",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{formatCurrency(row.receiptTotal)}</Typography>
            <Typography variant="body2" color="text.secondary">
              Discount {formatCurrency(row.discountAppliedAmount)}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "status",
        label: "Status",
        render: (value) => <FeeStatusChip value={value} />,
      },
    ],
    [],
  );

  const pendingColumns = useMemo(
    () => [
      {
        key: "student",
        label: "Student",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.studentSnapshot?.fullName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.studentSnapshot?.className}
              {row.studentSnapshot?.section ? ` (${row.studentSnapshot.section})` : ""}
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
        key: "balance",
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
          canCollect ? (
            <Button variant="text" onClick={() => setSelectedAssignment(row)}>
              Collect
            </Button>
          ) : (
            <Typography variant="body2" color="text.secondary">
              View only
            </Typography>
          )
        ),
      },
    ],
    [canCollect],
  );

  const handleReset = () => {
    setSearchValue(defaultFeePaymentFilters.search);
    dispatch(setFeePaymentFilters(defaultFeePaymentFilters));
  };

  const closeDialog = () => {
    setSelectedAssignment(null);
    setFormError("");
    setPaymentForm(buildPaymentForm());
  };

  const handleCollect = async () => {
    if (!selectedAssignment) {
      return;
    }

    if (!paymentForm.amount || Number(paymentForm.amount) <= 0) {
      setFormError("Enter a payment amount greater than zero.");
      return;
    }

    setFormError("");

    try {
      await dispatch(
        collectFeePaymentRecord({
          assignmentId: selectedAssignment.id,
          ...paymentForm,
        }),
      ).unwrap();

      closeDialog();
      dispatch(fetchFeePayments());
      dispatch(fetchPendingFeeAssignments());
      dispatch(fetchFeesSummary());
    } catch {
      // The slice exposes the API error.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Fee Collections"
        subtitle="Post payments, generate receipt-ready records, and review finance collection history."
        chipLabel={`${payments.pagination.total} receipts`}
      />

      {payments.error ? <Alert severity="error">{payments.error}</Alert> : null}
      {summary.error ? <Alert severity="error">{summary.error}</Alert> : null}

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} flexWrap="wrap" useFlexGap>
          <Typography variant="body2">
            Collected: {formatCurrency(summary.data?.collectionSummary?.amountCollected)}
          </Typography>
          <Typography variant="body2">
            Pending: {formatCurrency(summary.data?.collectionSummary?.totalBalance)}
          </Typography>
          <Typography variant="body2">
            Late fee: {formatCurrency(summary.data?.collectionSummary?.lateFeeCollected)}
          </Typography>
        </Stack>
      </Paper>

      <FeesFiltersBar
        title="Receipt filters"
        description="Filter payment history by receipt search, payment mode, or collection date range."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onReset={handleReset}
        filters={[
          {
            key: "paymentMode",
            label: "Payment Mode",
            value: payments.filters.paymentMode,
            options: [{ value: "", label: "All modes" }, ...paymentModeOptions],
            onChange: (value) => dispatch(setFeePaymentFilters({ paymentMode: value })),
            sx: { maxWidth: { xs: "100%", md: 180 } },
          },
          {
            key: "startDate",
            type: "date",
            label: "Start Date",
            value: payments.filters.startDate,
            onChange: (value) => dispatch(setFeePaymentFilters({ startDate: value })),
            sx: { maxWidth: { xs: "100%", md: 190 } },
          },
          {
            key: "endDate",
            type: "date",
            label: "End Date",
            value: payments.filters.endDate,
            onChange: (value) => dispatch(setFeePaymentFilters({ endDate: value })),
            sx: { maxWidth: { xs: "100%", md: 190 } },
          },
        ]}
      />

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        {payments.listStatus === "loading" ? <LinearProgress /> : null}
        <Stack spacing={2} sx={{ p: { xs: 2.25, md: 3 } }}>
          <Typography variant="h6">Receipt history</Typography>
          <AppDataTable
            columns={paymentColumns}
            rows={payments.list.map((record) => ({
              ...record,
              student: record.studentSnapshot?.fullName,
            }))}
            emptyState="No fee receipts match the selected filters."
          />

          <TablePagination
            component="div"
            count={payments.pagination.total}
            page={Math.max(payments.pagination.page - 1, 0)}
            rowsPerPage={payments.pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(setFeePaymentPage(nextPage + 1))
            }
            onRowsPerPageChange={(event) =>
              dispatch(setFeePaymentPageSize(Number(event.target.value)))
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        {pending.listStatus === "loading" ? <LinearProgress /> : null}
        <Stack spacing={2} sx={{ p: { xs: 2.25, md: 3 } }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            spacing={1}
          >
            <Stack spacing={0.5}>
              <Typography variant="h6">Pending collection queue</Typography>
              <Typography variant="body2" color="text.secondary">
                Use this queue to capture payments against outstanding student assignments.
              </Typography>
            </Stack>
            <Button variant="text" onClick={() => navigate(`${page.basePath}/pending`)}>
              Open full pending report
            </Button>
          </Stack>

          <AppDataTable
            columns={pendingColumns}
            rows={pending.list.map((record) => ({
              ...record,
              student: record.studentSnapshot?.fullName,
              assignment: record.assignmentLabel,
              balance: record.balanceAmount,
            }))}
            emptyState="There are no pending dues in the current finance queue."
          />
        </Stack>
      </Paper>

      <AppDialog
        open={Boolean(selectedAssignment) && canCollect}
        title="Collect fee payment"
        description="Record the receipt details so the assignment and ledger stay in sync."
        confirmText={
          payments.mutationStatus === "loading" ? "Posting..." : "Post Payment"
        }
        onClose={closeDialog}
        onConfirm={handleCollect}
      >
        <Stack spacing={2}>
          {formError ? <Alert severity="warning">{formError}</Alert> : null}

          {selectedAssignment ? (
            <Paper sx={{ p: 2, borderRadius: 3, bgcolor: "rgba(14, 32, 88, 0.03)" }}>
              <Stack spacing={0.45}>
                <Typography variant="subtitle2">{selectedAssignment.assignmentLabel}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedAssignment.studentSnapshot?.fullName} | Balance {formatCurrency(selectedAssignment.balanceAmount)}
                </Typography>
              </Stack>
            </Paper>
          ) : null}

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              type="date"
              label="Payment Date"
              value={paymentForm.paymentDate}
              onChange={(event) =>
                setPaymentForm((currentState) => ({
                  ...currentState,
                  paymentDate: event.target.value,
                }))
              }
              InputLabelProps={{ shrink: true }}
            />
            <FormTextField
              label="Amount"
              type="number"
              value={paymentForm.amount}
              onChange={(event) =>
                setPaymentForm((currentState) => ({
                  ...currentState,
                  amount: event.target.value,
                }))
              }
            />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Late Fee"
              type="number"
              value={paymentForm.lateFeeAmount}
              onChange={(event) =>
                setPaymentForm((currentState) => ({
                  ...currentState,
                  lateFeeAmount: event.target.value,
                }))
              }
            />
            <FormTextField
              label="Discount Applied"
              type="number"
              value={paymentForm.discountAppliedAmount}
              onChange={(event) =>
                setPaymentForm((currentState) => ({
                  ...currentState,
                  discountAppliedAmount: event.target.value,
                }))
              }
            />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              select
              label="Payment Mode"
              value={paymentForm.paymentMode}
              onChange={(event) =>
                setPaymentForm((currentState) => ({
                  ...currentState,
                  paymentMode: event.target.value,
                }))
              }
            >
              {paymentModeOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </FormTextField>
            <FormTextField
              label="Reference Number"
              value={paymentForm.referenceNumber}
              onChange={(event) =>
                setPaymentForm((currentState) => ({
                  ...currentState,
                  referenceNumber: event.target.value,
                }))
              }
            />
          </Stack>

          <FormTextField
            label="Remarks"
            value={paymentForm.remarks}
            onChange={(event) =>
              setPaymentForm((currentState) => ({
                ...currentState,
                remarks: event.target.value,
              }))
            }
            multiline
            minRows={2}
          />
        </Stack>
      </AppDialog>
    </Stack>
  );
};

export default FeeCollectionPage;
