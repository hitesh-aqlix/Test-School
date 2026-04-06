import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Container, Box, Stack, Paper, Typography, Grid } from "@mui/material";
import {
  fetchFeeReport,
  setFeeReportFilters,
} from "../../features/reports/reportsSlice";
import { defaultFeeReportFilters } from "../../features/reports/reportsHelpers";
import {
  ReportFilters,
  ReportTable,
  ReportExportButton,
} from "../../components/reports";

const feeReportColumns = [
  { id: "enrollmentNumber", label: "Enrollment #", minWidth: 120 },
  { id: "amount", label: "Amount", minWidth: 100, format: (v) => `₹${v}` },
  { id: "status", label: "Status", minWidth: 100 },
  {
    id: "paymentDate",
    label: "Payment Date",
    minWidth: 120,
    format: (value) => (value ? new Date(value).toLocaleDateString() : "--"),
  },
  { id: "class", label: "Class", minWidth: 80 },
];

const filterConfig = [
  {
    name: "startDate",
    label: "Start Date",
    type: "date",
  },
  {
    name: "endDate",
    label: "End Date",
    type: "date",
  },
  {
    name: "class",
    label: "Class",
    type: "text",
    placeholder: "e.g., 10-A",
  },
  {
    name: "paymentStatus",
    label: "Payment Status",
    type: "select",
    options: [
      { value: "pending", label: "Pending" },
      { value: "partial", label: "Partial" },
      { value: "paid", label: "Paid" },
    ],
  },
];

export const FeeSummaryPage = () => {
  const dispatch = useDispatch();
  const { feeReport } = useSelector((state) => state.reports);
  const { data, status, error, filters } = feeReport;

  useEffect(() => {
    dispatch(fetchFeeReport(filters));
  }, []);

  const handleFilterChange = (updatedFilters) => {
    dispatch(setFeeReportFilters(updatedFilters));
  };

  const handleApplyFilters = () => {
    dispatch(fetchFeeReport(filters));
  };

  const handleClearFilters = () => {
    dispatch(setFeeReportFilters(defaultFeeReportFilters));
    dispatch(fetchFeeReport(defaultFeeReportFilters));
  };

  const handlePageChange = (newPage) => {
    const updatedFilters = { ...filters, page: newPage };
    dispatch(setFeeReportFilters(updatedFilters));
    dispatch(fetchFeeReport(updatedFilters));
  };

  const handleRowsPerPageChange = (newLimit) => {
    const updatedFilters = { ...filters, page: 1, limit: newLimit };
    dispatch(setFeeReportFilters(updatedFilters));
    dispatch(fetchFeeReport(updatedFilters));
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
            Fee Summary Report
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Track fee collections and payment status
          </Typography>
        </Box>

        {/* Filters */}
        <ReportFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          onClear={handleClearFilters}
          filterConfig={filterConfig}
          loading={status === "loading"}
        />

        {/* Summary Stats */}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography color="textSecondary" variant="body2">
                Total Payments
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {data?.summary?.totalPayments || 0}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography color="textSecondary" variant="body2">
                Total Amount
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                ₹{data?.summary?.totalAmount || 0}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography color="textSecondary" variant="body2">
                Paid Count
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, color: "green" }}>
                {data?.summary?.paidCount || 0}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography color="textSecondary" variant="body2">
                Pending Amount
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, color: "orange" }}>
                ₹{data?.summary?.pendingAmount || 0}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Export Button */}
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <ReportExportButton
            data={data?.report || []}
            columns={feeReportColumns}
            filename="fee-summary-report"
            loading={status === "loading"}
          />
        </Box>

        {/* Table */}
        <ReportTable
          columns={feeReportColumns}
          rows={data?.report || []}
          loading={status === "loading"}
          error={error}
          pagination={data?.metadata || {}}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
          emptyStateMessage="No fee records found with selected filters"
        />
      </Stack>
    </Container>
  );
};

export default FeeSummaryPage;
