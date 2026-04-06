import { useMemo, useState } from "react";
import {
  Box,
  Chip,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import AppDataTable from "../../../components/tables/AppDataTable";
import { formatDate, formatDateTime } from "../../../utils/formatting";
import { formatCurrency } from "../feesHelpers";
import FeeStatusChip from "./FeeStatusChip";

const SummaryCard = ({ label, value }) => (
  <Paper
    sx={{
      p: 2,
      borderRadius: 3,
      border: "1px solid rgba(14, 32, 88, 0.08)",
      minWidth: 180,
    }}
  >
    <Stack spacing={0.4}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h6">{value}</Typography>
    </Stack>
  </Paper>
);

const FeeLedgerView = ({ ledger, emptyMessage }) => {
  const [activeTab, setActiveTab] = useState("assignments");

  const assignmentColumns = useMemo(
    () => [
      {
        key: "assignment",
        label: "Assignment",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.assignmentLabel}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.academicYear}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "dueDate",
        label: "Due Date",
        render: (value) => formatDate(value),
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
        key: "paymentStatus",
        label: "Payment",
        render: (value, row) => (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <FeeStatusChip value={row.status} variant="outlined" />
            <FeeStatusChip value={value} />
          </Stack>
        ),
      },
    ],
    [],
  );

  const paymentColumns = useMemo(
    () => [
      {
        key: "receiptNumber",
        label: "Receipt",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.receiptNumber}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.paymentMode}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "paymentDate",
        label: "Collected On",
        render: (value) => formatDateTime(value),
      },
      {
        key: "receiptTotal",
        label: "Receipt Total",
        render: (value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{formatCurrency(value)}</Typography>
            <Typography variant="body2" color="text.secondary">
              Discount: {formatCurrency(row.discountAppliedAmount)}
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

  if (!ledger) {
    return (
      <Paper sx={{ p: 3, borderRadius: 4 }}>
        <Typography variant="body2" color="text.secondary">
          {emptyMessage}
        </Typography>
      </Paper>
    );
  }

  return (
    <Stack spacing={3}>
      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack
            direction={{ xs: "column", lg: "row" }}
            justifyContent="space-between"
            spacing={1.5}
            alignItems={{ xs: "flex-start", lg: "center" }}
          >
            <Stack spacing={0.5}>
              <Typography variant="h6">{ledger.student?.fullName ?? "Student"}</Typography>
              <Typography variant="body2" color="text.secondary">
                Admission #{ledger.student?.admissionNumber} | {ledger.student?.className}
                {ledger.student?.section ? ` (${ledger.student.section})` : ""}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip label={`${ledger.assignments?.length ?? 0} assignments`} variant="outlined" />
              <Chip label={`${ledger.payments?.length ?? 0} receipts`} variant="outlined" />
            </Stack>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} flexWrap="wrap" useFlexGap>
            <SummaryCard label="Total Payable" value={formatCurrency(ledger.summary?.payableAmount)} />
            <SummaryCard label="Collected" value={formatCurrency(ledger.summary?.paidAmount)} />
            <SummaryCard label="Outstanding" value={formatCurrency(ledger.summary?.balanceAmount)} />
            <SummaryCard label="Late Fee" value={formatCurrency(ledger.summary?.lateFeeCollectedAmount)} />
          </Stack>
        </Stack>
      </Paper>

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        <Box sx={{ borderBottom: "1px solid rgba(14, 32, 88, 0.08)", px: 2 }}>
          <Tabs value={activeTab} onChange={(_event, nextValue) => setActiveTab(nextValue)}>
            <Tab label="Assignments" value="assignments" />
            <Tab label="Receipts" value="payments" />
          </Tabs>
        </Box>

        <Box sx={{ p: { xs: 2.25, md: 3 } }}>
          {activeTab === "assignments" ? (
            <AppDataTable
              columns={assignmentColumns}
              rows={(ledger.assignments ?? []).map((record) => ({
                ...record,
                assignment: record.assignmentLabel,
                totals: record.payableAmount,
              }))}
              emptyState="No fee assignments are available for this student."
            />
          ) : (
            <AppDataTable
              columns={paymentColumns}
              rows={(ledger.payments ?? []).map((record) => ({
                ...record,
                receiptNumber: record.receiptNumber,
              }))}
              emptyState="No payment receipts are available for this student."
            />
          )}
        </Box>
      </Paper>
    </Stack>
  );
};

export default FeeLedgerView;
