import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Button, Paper, Stack, Typography } from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import ExpenseStatusChip from "../../features/expenses/components/ExpenseStatusChip";
import {
  canManageExpenses,
} from "../../features/expenses/expensesAccess";
import {
  clearExpenseSelection,
  fetchExpenseEntryById,
  updateExpenseEntryRecordStatus,
} from "../../features/expenses/expensesSlice";
import { formatCurrency } from "../../features/expenses/expensesHelpers";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatDate, formatDateTime } from "../../utils/formatting";

const MetaLine = ({ label, value }) => (
  <Stack spacing={0.35}>
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="body2">{value || "Not available"}</Typography>
  </Stack>
);

const ExpenseEntryDetailPage = ({ page }) => {
  const { expenseId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = canManageExpenses(user);
  const { selectedRecord, detailStatus, error } = useAppSelector(
    (state) => state.expenses.entries,
  );

  useEffect(() => {
    dispatch(fetchExpenseEntryById(expenseId));

    return () => {
      dispatch(clearExpenseSelection("entries"));
    };
  }, [dispatch, expenseId]);

  if (detailStatus === "loading" && !selectedRecord) {
    return <FullScreenLoader message="Loading expense voucher..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={selectedRecord?.expenseTitle || "Expense Voucher"}
        subtitle={selectedRecord?.description || page.description}
        chipLabel={selectedRecord?.voucherNumber || "Voucher detail"}
      />

      <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
        <Button variant="outlined" onClick={() => navigate(`${page.basePath}/entries`)}>
          Back
        </Button>
        {canManage ? (
          <Button
            variant="contained"
            onClick={() => navigate(`${page.basePath}/entries/${expenseId}/edit`)}
          >
            Edit Voucher
          </Button>
        ) : null}
        {canManage && selectedRecord?.status === "draft" ? (
          <Button
            variant="outlined"
            onClick={() =>
              dispatch(
                updateExpenseEntryRecordStatus({
                  expenseId,
                  payload: { status: "posted" },
                }),
              )
            }
          >
            Post Voucher
          </Button>
        ) : null}
      </Stack>

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            spacing={2}
          >
            <Stack spacing={0.5}>
              <Typography variant="h6">Voucher summary</Typography>
              <Typography variant="body2" color="text.secondary">
                Review the finance mapping, voucher state, and posting metadata for this expense record.
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <ExpenseStatusChip value={selectedRecord?.status} />
              <ExpenseStatusChip value={selectedRecord?.paymentStatus} variant="outlined" />
            </Stack>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={2} flexWrap="wrap" useFlexGap>
            <MetaLine label="Voucher Number" value={selectedRecord?.voucherNumber} />
            <MetaLine label="Voucher Date" value={formatDate(selectedRecord?.voucherDate)} />
            <MetaLine label="Expense Date" value={formatDate(selectedRecord?.expenseDate)} />
            <MetaLine label="Payment Mode" value={selectedRecord?.paymentModeName} />
            <MetaLine label="Payment Reference" value={selectedRecord?.paymentReferenceNumber} />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={2} flexWrap="wrap" useFlexGap>
            <MetaLine
              label="Category"
              value={selectedRecord?.categorySnapshot?.categoryName}
            />
            <MetaLine
              label="Party"
              value={selectedRecord?.partySnapshot?.partyName}
            />
            <MetaLine
              label="Approved At"
              value={formatDateTime(selectedRecord?.approvedAt)}
            />
            <MetaLine
              label="Cancelled At"
              value={formatDateTime(selectedRecord?.cancelledAt)}
            />
          </Stack>
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Finance totals</Typography>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} flexWrap="wrap" useFlexGap>
            <MetaLine label="Base Amount" value={formatCurrency(selectedRecord?.amount)} />
            <MetaLine label="Tax Amount" value={formatCurrency(selectedRecord?.taxAmount)} />
            <MetaLine
              label="Deduction Amount"
              value={formatCurrency(selectedRecord?.deductionAmount)}
            />
            <MetaLine label="Total Amount" value={formatCurrency(selectedRecord?.totalAmount)} />
          </Stack>
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={1}>
          <Typography variant="h6">Narration</Typography>
          <Typography variant="body2" color="text.secondary">
            {selectedRecord?.description || "No narration has been added for this voucher."}
          </Typography>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default ExpenseEntryDetailPage;
