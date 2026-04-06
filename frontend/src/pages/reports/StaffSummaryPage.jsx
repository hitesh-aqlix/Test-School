import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Container, Box, Stack, Paper, Typography } from "@mui/material";
import {
  fetchStaffReport,
  setStaffReportFilters,
  clearReportsError,
} from "../../features/reports/reportsSlice";
import { defaultStaffReportFilters } from "../../features/reports/reportsHelpers";
import {
  ReportFilters,
  ReportTable,
  ReportExportButton,
} from "../../components/reports";

const staffReportColumns = [
  { id: "employeeId", label: "Employee ID", minWidth: 120 },
  { id: "name", label: "Staff Name", minWidth: 180 },
  { id: "department", label: "Department", minWidth: 120 },
  { id: "designation", label: "Designation", minWidth: 120 },
  { id: "email", label: "Email", minWidth: 180 },
  { id: "phone", label: "Phone", minWidth: 120 },
  {
    id: "dateOfJoining",
    label: "Date of Joining",
    minWidth: 120,
    format: (value) => (value ? new Date(value).toLocaleDateString() : "--"),
  },
];

const filterConfig = [
  {
    name: "department",
    label: "Department",
    type: "text",
    placeholder: "e.g., Science, Arts",
  },
];

export const StaffSummaryPage = () => {
  const dispatch = useDispatch();
  const { staffReport } = useSelector((state) => state.reports);
  const { data, status, error, filters } = staffReport;

  useEffect(() => {
    dispatch(fetchStaffReport(filters));
  }, []);

  const handleFilterChange = (updatedFilters) => {
    dispatch(setStaffReportFilters(updatedFilters));
  };

  const handleApplyFilters = () => {
    dispatch(fetchStaffReport(filters));
  };

  const handleClearFilters = () => {
    dispatch(setStaffReportFilters(defaultStaffReportFilters));
    dispatch(fetchStaffReport(defaultStaffReportFilters));
  };

  const handlePageChange = (newPage) => {
    const updatedFilters = { ...filters, page: newPage };
    dispatch(setStaffReportFilters(updatedFilters));
    dispatch(fetchStaffReport(updatedFilters));
  };

  const handleRowsPerPageChange = (newLimit) => {
    const updatedFilters = { ...filters, page: 1, limit: newLimit };
    dispatch(setStaffReportFilters(updatedFilters));
    dispatch(fetchStaffReport(updatedFilters));
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
            Staff Summary Report
          </Typography>
          <Typography variant="body2" color="textSecondary">
            View and analyze staff records and information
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

        {/* Export and Summary */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Paper elevation={1} sx={{ p: 2, flex: 1, mr: 2 }}>
            <Stack direction="row" spacing={3}>
              <Box>
                <Typography color="textSecondary" variant="body2">
                  Total Staff
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {data?.summary?.totalStaff || 0}
                </Typography>
              </Box>
            </Stack>
          </Paper>
          <ReportExportButton
            data={data?.report || []}
            columns={staffReportColumns}
            filename="staff-summary-report"
            loading={status === "loading"}
          />
        </Box>

        {/* Table */}
        <ReportTable
          columns={staffReportColumns}
          rows={data?.report || []}
          loading={status === "loading"}
          error={error}
          pagination={data?.metadata || {}}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
          emptyStateMessage="No staff found with selected filters"
        />
      </Stack>
    </Container>
  );
};

export default StaffSummaryPage;
