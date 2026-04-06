import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Container, Box, Stack, Paper, Typography, Grid } from "@mui/material";
import {
  fetchAttendanceReport,
  setAttendanceReportFilters,
} from "../../features/reports/reportsSlice";
import { defaultAttendanceReportFilters } from "../../features/reports/reportsHelpers";
import {
  ReportFilters,
  ReportTable,
  ReportExportButton,
} from "../../components/reports";

const attendanceReportColumns = [
  { id: "id", label: "ID", minWidth: 100 },
  {
    id: "date",
    label: "Date",
    minWidth: 120,
    format: (value) => (value ? new Date(value).toLocaleDateString() : "--"),
  },
  { id: "status", label: "Status", minWidth: 100 },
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
    name: "attendanceType",
    label: "Attendance Type",
    type: "select",
    options: [
      { value: "student", label: "Student" },
      { value: "staff", label: "Staff" },
    ],
  },
];

export const AttendanceSummaryPage = () => {
  const dispatch = useDispatch();
  const { attendanceReport } = useSelector((state) => state.reports);
  const { data, status, error, filters } = attendanceReport;

  useEffect(() => {
    dispatch(fetchAttendanceReport(filters));
  }, []);

  const handleFilterChange = (updatedFilters) => {
    dispatch(setAttendanceReportFilters(updatedFilters));
  };

  const handleApplyFilters = () => {
    dispatch(fetchAttendanceReport(filters));
  };

  const handleClearFilters = () => {
    dispatch(setAttendanceReportFilters(defaultAttendanceReportFilters));
    dispatch(fetchAttendanceReport(defaultAttendanceReportFilters));
  };

  const handlePageChange = (newPage) => {
    const updatedFilters = { ...filters, page: newPage };
    dispatch(setAttendanceReportFilters(updatedFilters));
    dispatch(fetchAttendanceReport(updatedFilters));
  };

  const handleRowsPerPageChange = (newLimit) => {
    const updatedFilters = { ...filters, page: 1, limit: newLimit };
    dispatch(setAttendanceReportFilters(updatedFilters));
    dispatch(fetchAttendanceReport(updatedFilters));
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
            Attendance Summary Report
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Track attendance patterns and statistics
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
                Total Records
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {data?.summary?.totalRecords || 0}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography color="textSecondary" variant="body2">
                Present
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, color: "green" }}>
                {data?.summary?.presentCount || 0}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography color="textSecondary" variant="body2">
                Absent
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, color: "red" }}>
                {data?.summary?.absentCount || 0}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography color="textSecondary" variant="body2">
                Attendance %
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {data?.summary?.presentPercentage || 0}%
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Export Button */}
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <ReportExportButton
            data={data?.report || []}
            columns={attendanceReportColumns}
            filename="attendance-summary-report"
            loading={status === "loading"}
          />
        </Box>

        {/* Table */}
        <ReportTable
          columns={attendanceReportColumns}
          rows={data?.report || []}
          loading={status === "loading"}
          error={error}
          pagination={data?.metadata || {}}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
          emptyStateMessage="No attendance records found with selected filters"
        />
      </Stack>
    </Container>
  );
};

export default AttendanceSummaryPage;
