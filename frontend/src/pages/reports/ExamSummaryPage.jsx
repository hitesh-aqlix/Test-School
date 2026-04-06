import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Container, Box, Stack, Paper, Typography, Grid } from "@mui/material";
import {
  fetchExamReport,
  setExamReportFilters,
} from "../../features/reports/reportsSlice";
import { defaultExamReportFilters } from "../../features/reports/reportsHelpers";
import {
  ReportFilters,
  ReportTable,
  ReportExportButton,
} from "../../components/reports";

const examReportColumns = [
  { id: "enrollmentNumber", label: "Enrollment #", minWidth: 120 },
  { id: "examName", label: "Exam Name", minWidth: 150 },
  { id: "subject", label: "Subject", minWidth: 120 },
  { id: "marksObtained", label: "Marks Obtained", minWidth: 100 },
  { id: "totalMarks", label: "Total Marks", minWidth: 100 },
  { id: "percentage", label: "Percentage", minWidth: 100, format: (v) => `${v}%` },
  { id: "class", label: "Class", minWidth: 80 },
];

const filterConfig = [
  {
    name: "examId",
    label: "Exam ID",
    type: "text",
    placeholder: "e.g., MIDTERM-2024",
  },
  {
    name: "class",
    label: "Class",
    type: "text",
    placeholder: "e.g., 10-A",
  },
];

export const ExamSummaryPage = () => {
  const dispatch = useDispatch();
  const { examReport } = useSelector((state) => state.reports);
  const { data, status, error, filters } = examReport;

  useEffect(() => {
    dispatch(fetchExamReport(filters));
  }, []);

  const handleFilterChange = (updatedFilters) => {
    dispatch(setExamReportFilters(updatedFilters));
  };

  const handleApplyFilters = () => {
    dispatch(fetchExamReport(filters));
  };

  const handleClearFilters = () => {
    dispatch(setExamReportFilters(defaultExamReportFilters));
    dispatch(fetchExamReport(defaultExamReportFilters));
  };

  const handlePageChange = (newPage) => {
    const updatedFilters = { ...filters, page: newPage };
    dispatch(setExamReportFilters(updatedFilters));
    dispatch(fetchExamReport(updatedFilters));
  };

  const handleRowsPerPageChange = (newLimit) => {
    const updatedFilters = { ...filters, page: 1, limit: newLimit };
    dispatch(setExamReportFilters(updatedFilters));
    dispatch(fetchExamReport(updatedFilters));
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
            Exam Summary Report
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Analyze exam results and student performance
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
                Total Results
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {data?.summary?.totalResults || 0}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography color="textSecondary" variant="body2">
                Average Percentage
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {data?.summary?.averagePercentage || 0}%
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Export Button */}
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <ReportExportButton
            data={data?.report || []}
            columns={examReportColumns}
            filename="exam-summary-report"
            loading={status === "loading"}
          />
        </Box>

        {/* Table */}
        <ReportTable
          columns={examReportColumns}
          rows={data?.report || []}
          loading={status === "loading"}
          error={error}
          pagination={data?.metadata || {}}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
          emptyStateMessage="No exam results found with selected filters"
        />
      </Stack>
    </Container>
  );
};

export default ExamSummaryPage;
