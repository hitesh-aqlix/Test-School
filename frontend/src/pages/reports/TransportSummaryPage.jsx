import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Container, Box, Stack, Paper, Typography, Grid } from "@mui/material";
import {
  fetchTransportReport,
  setTransportReportFilters,
} from "../../features/reports/reportsSlice";
import { defaultTransportReportFilters } from "../../features/reports/reportsHelpers";
import {
  ReportFilters,
  ReportTable,
  ReportExportButton,
} from "../../components/reports";

const transportReportColumns = [
  { id: "enrollmentNumber", label: "Enrollment #", minWidth: 120 },
  { id: "name", label: "Student Name", minWidth: 180 },
  { id: "route", label: "Route", minWidth: 120 },
  { id: "status", label: "Status", minWidth: 100 },
  { id: "class", label: "Class", minWidth: 80 },
];

const filterConfig = [
  {
    name: "route",
    label: "Route",
    type: "text",
    placeholder: "e.g., Route-A, Route-B",
  },
  {
    name: "class",
    label: "Class",
    type: "text",
    placeholder: "e.g., 10-A",
  },
];

export const TransportSummaryPage = () => {
  const dispatch = useDispatch();
  const { transportReport } = useSelector((state) => state.reports);
  const { data, status, error, filters } = transportReport;

  useEffect(() => {
    dispatch(fetchTransportReport(filters));
  }, []);

  const handleFilterChange = (updatedFilters) => {
    dispatch(setTransportReportFilters(updatedFilters));
  };

  const handleApplyFilters = () => {
    dispatch(fetchTransportReport(filters));
  };

  const handleClearFilters = () => {
    dispatch(setTransportReportFilters(defaultTransportReportFilters));
    dispatch(fetchTransportReport(defaultTransportReportFilters));
  };

  const handlePageChange = (newPage) => {
    const updatedFilters = { ...filters, page: newPage };
    dispatch(setTransportReportFilters(updatedFilters));
    dispatch(fetchTransportReport(updatedFilters));
  };

  const handleRowsPerPageChange = (newLimit) => {
    const updatedFilters = { ...filters, page: 1, limit: newLimit };
    dispatch(setTransportReportFilters(updatedFilters));
    dispatch(fetchTransportReport(updatedFilters));
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
            Transport Summary Report
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Track student transport assignments and routes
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
                Total Assignments
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {data?.summary?.totalAssignments || 0}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography color="textSecondary" variant="body2">
                Active Students
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, color: "green" }}>
                {data?.summary?.activeCount || 0}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography color="textSecondary" variant="body2">
                Inactive Students
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, color: "red" }}>
                {data?.summary?.inactiveCount || 0}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Export Button */}
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <ReportExportButton
            data={data?.report || []}
            columns={transportReportColumns}
            filename="transport-summary-report"
            loading={status === "loading"}
          />
        </Box>

        {/* Table */}
        <ReportTable
          columns={transportReportColumns}
          rows={data?.report || []}
          loading={status === "loading"}
          error={error}
          pagination={data?.metadata || {}}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
          emptyStateMessage="No transport assignments found with selected filters"
        />
      </Stack>
    </Container>
  );
};

export default TransportSummaryPage;
