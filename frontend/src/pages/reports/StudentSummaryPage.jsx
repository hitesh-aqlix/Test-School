import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Container, Box, Stack, Paper, Typography } from "@mui/material";
import {
  fetchStudentReport,
  setStudentReportFilters,
  clearReportsError,
} from "../../features/reports/reportsSlice";
import { defaultStudentReportFilters } from "../../features/reports/reportsHelpers";
import {
  ReportFilters,
  ReportTable,
  ReportExportButton,
} from "../../components/reports";

const studentReportColumns = [
  { id: "enrollmentNumber", label: "Enrollment #", minWidth: 120 },
  { id: "name", label: "Student Name", minWidth: 180 },
  { id: "class", label: "Class", minWidth: 80 },
  { id: "section", label: "Section", minWidth: 80 },
  {
    id: "dateOfBirth",
    label: "Date of Birth",
    minWidth: 120,
    format: (value) => (value ? new Date(value).toLocaleDateString() : "--"),
  },
  { id: "gender", label: "Gender", minWidth: 80 },
  { id: "email", label: "Email", minWidth: 180 },
  { id: "phone", label: "Phone", minWidth: 120 },
];

const filterConfig = [
  {
    name: "class",
    label: "Class",
    type: "text",
    placeholder: "e.g., 10-A",
  },
  {
    name: "section",
    label: "Section",
    type: "text",
    placeholder: "e.g., A, B, C",
  },
];

export const StudentSummaryPage = () => {
  const dispatch = useDispatch();
  const { studentReport } = useSelector((state) => state.reports);
  const { data, status, error, filters } = studentReport;

  useEffect(() => {
    dispatch(fetchStudentReport(filters));
  }, []);

  const handleFilterChange = (updatedFilters) => {
    dispatch(setStudentReportFilters(updatedFilters));
  };

  const handleApplyFilters = () => {
    dispatch(fetchStudentReport(filters));
  };

  const handleClearFilters = () => {
    dispatch(setStudentReportFilters(defaultStudentReportFilters));
    dispatch(fetchStudentReport(defaultStudentReportFilters));
  };

  const handlePageChange = (newPage) => {
    const updatedFilters = { ...filters, page: newPage };
    dispatch(setStudentReportFilters(updatedFilters));
    dispatch(fetchStudentReport(updatedFilters));
  };

  const handleRowsPerPageChange = (newLimit) => {
    const updatedFilters = { ...filters, page: 1, limit: newLimit };
    dispatch(setStudentReportFilters(updatedFilters));
    dispatch(fetchStudentReport(updatedFilters));
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
            Student Summary Report
          </Typography>
          <Typography variant="body2" color="textSecondary">
            View and analyze student records across the institution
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
                  Total Students
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {data?.summary?.totalStudents || 0}
                </Typography>
              </Box>
            </Stack>
          </Paper>
          <ReportExportButton
            data={data?.report || []}
            columns={studentReportColumns}
            filename="student-summary-report"
            loading={status === "loading"}
          />
        </Box>

        {/* Table */}
        <ReportTable
          columns={studentReportColumns}
          rows={data?.report || []}
          loading={status === "loading"}
          error={error}
          pagination={data?.metadata || {}}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
          emptyStateMessage="No students found with selected filters"
        />
      </Stack>
    </Container>
  );
};

export default StudentSummaryPage;
