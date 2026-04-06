import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Tabs,
  TablePagination,
  Typography,
} from "@mui/material";

import PageHero from "../../components/common/PageHero";
import AppDataTable from "../../components/tables/AppDataTable";
import FormTextField from "../../components/forms/FormTextField";
import AttendanceStatusChip from "../../features/attendance/components/AttendanceStatusChip";
import {
  fetchAbsentStudents,
  fetchStaffAttendanceRecords,
  fetchStudentAttendanceRecords,
  setAbsentListFilters,
  setStaffAttendanceRecordFilters,
  setStaffAttendanceRecordPage,
  setStaffAttendanceRecordPageSize,
  setStudentAttendanceRecordFilters,
  setStudentAttendanceRecordPage,
  setStudentAttendanceRecordPageSize,
} from "../../features/attendance/attendanceSlice";
import {
  formatAttendanceDateLabel,
  staffAttendanceStatusOptions,
  studentAttendanceStatusOptions,
} from "../../features/attendance/attendanceHelpers";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import RowActionMenu from "../../components/tables/RowActionMenu";

const AttendanceReportsPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [tab, setTab] = useState("students");
  const studentRecords = useAppSelector((state) => state.attendance.studentRecords);
  const staffRecords = useAppSelector((state) => state.attendance.staffRecords);
  const absentList = useAppSelector((state) => state.attendance.absentList);
  const [studentSearch, setStudentSearch] = useState(studentRecords.filters.search);
  const [staffSearch, setStaffSearch] = useState(staffRecords.filters.search);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (studentSearch !== studentRecords.filters.search) {
        dispatch(
          setStudentAttendanceRecordFilters({
            search: studentSearch,
          }),
        );
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, studentRecords.filters.search, studentSearch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (staffSearch !== staffRecords.filters.search) {
        dispatch(
          setStaffAttendanceRecordFilters({
            search: staffSearch,
          }),
        );
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, staffRecords.filters.search, staffSearch]);

  useEffect(() => {
    dispatch(fetchStudentAttendanceRecords());
  }, [
    dispatch,
    studentRecords.filters.className,
    studentRecords.filters.date,
    studentRecords.filters.search,
    studentRecords.filters.section,
    studentRecords.filters.status,
    studentRecords.pagination.limit,
    studentRecords.pagination.page,
  ]);

  useEffect(() => {
    dispatch(fetchStaffAttendanceRecords());
  }, [
    dispatch,
    staffRecords.filters.date,
    staffRecords.filters.department,
    staffRecords.filters.search,
    staffRecords.filters.status,
    staffRecords.pagination.limit,
    staffRecords.pagination.page,
  ]);

  useEffect(() => {
    dispatch(fetchAbsentStudents());
  }, [
    absentList.filters.className,
    absentList.filters.date,
    absentList.filters.section,
    dispatch,
  ]);

  const studentColumns = [
    {
      key: "studentName",
      label: "Student",
      render: (_value, row) => (
        <Stack spacing={0.35}>
          <Typography variant="subtitle2">{row.studentName}</Typography>
          <Typography variant="body2" color="text.secondary">
            Admission #{row.admissionNumber}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "className",
      label: "Class",
      render: (_value, row) => `${row.className} (${row.section})`,
    },
    {
      key: "attendanceDate",
      label: "Date",
      render: (value) => formatAttendanceDateLabel(value),
    },
    {
      key: "attendanceStatus",
      label: "Status",
      render: (value) => <AttendanceStatusChip value={value} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (_value, row) => (
        <RowActionMenu
          actions={[
            {
              label: "View history",
              onClick: () => navigate(`${page.basePath}/students/${row.studentId}`),
            },
          ]}
        />
      ),
    },
  ];

  const staffColumns = [
    {
      key: "staffName",
      label: "Staff",
      render: (_value, row) => (
        <Stack spacing={0.35}>
          <Typography variant="subtitle2">{row.staffName}</Typography>
          <Typography variant="body2" color="text.secondary">
            Employee code: {row.employeeCode}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "department",
      label: "Department",
      render: (_value, row) => row.department || "No department",
    },
    {
      key: "attendanceDate",
      label: "Date",
      render: (value) => formatAttendanceDateLabel(value),
    },
    {
      key: "attendanceStatus",
      label: "Status",
      render: (value) => <AttendanceStatusChip value={value} />,
    },
  ];

  const absentColumns = [
    {
      key: "studentName",
      label: "Student",
    },
    {
      key: "className",
      label: "Class",
      render: (_value, row) => `${row.className} (${row.section})`,
    },
    {
      key: "attendanceStatus",
      label: "Status",
      render: (value) => <AttendanceStatusChip value={value} />,
    },
    {
      key: "remarks",
      label: "Remarks",
      render: (value) => value || "No remarks",
    },
  ];

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Attendance Reports"
        subtitle="Review class-wise attendance, staff attendance records, and the day’s absent list from one reporting surface."
        chipLabel="Attendance reporting"
      />

      {studentRecords.error && tab === "students" ? (
        <Alert severity="error">{studentRecords.error}</Alert>
      ) : null}
      {staffRecords.error && tab === "staff" ? (
        <Alert severity="error">{staffRecords.error}</Alert>
      ) : null}
      {absentList.error && tab === "absent" ? (
        <Alert severity="error">{absentList.error}</Alert>
      ) : null}

      <Paper sx={{ borderRadius: 4 }}>
        <Tabs
          value={tab}
          onChange={(_event, nextValue) => setTab(nextValue)}
          sx={{ px: 2.5, pt: 1.5 }}
        >
          <Tab value="students" label="Student Records" />
          <Tab value="staff" label="Staff Records" />
          <Tab value="absent" label="Absent List" />
        </Tabs>
      </Paper>

      {tab === "students" ? (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={2}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <FormTextField
                label="Search"
                value={studentSearch}
                onChange={(event) => setStudentSearch(event.target.value)}
                placeholder="Student name or admission number"
              />
              <FormTextField
                label="Date"
                type="date"
                value={studentRecords.filters.date}
                onChange={(event) =>
                  dispatch(
                    setStudentAttendanceRecordFilters({
                      date: event.target.value,
                    }),
                  )
                }
                InputLabelProps={{ shrink: true }}
              />
              <FormTextField
                label="Class"
                value={studentRecords.filters.className}
                onChange={(event) =>
                  dispatch(
                    setStudentAttendanceRecordFilters({
                      className: event.target.value,
                    }),
                  )
                }
              />
              <FormTextField
                label="Section"
                value={studentRecords.filters.section}
                onChange={(event) =>
                  dispatch(
                    setStudentAttendanceRecordFilters({
                      section: event.target.value,
                    }),
                  )
                }
              />
              <FormTextField
                select
                label="Status"
                value={studentRecords.filters.status}
                onChange={(event) =>
                  dispatch(
                    setStudentAttendanceRecordFilters({
                      status: event.target.value,
                    }),
                  )
                }
                sx={{ maxWidth: { xs: "100%", md: 180 } }}
              >
                <MenuItem value="">All statuses</MenuItem>
                {studentAttendanceStatusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </FormTextField>
            </Stack>

            <AppDataTable
              columns={studentColumns}
              rows={studentRecords.list}
              emptyState="No student attendance records match the selected filters."
            />

            <TablePagination
              component="div"
              count={studentRecords.pagination.total}
              page={Math.max(studentRecords.pagination.page - 1, 0)}
              rowsPerPage={studentRecords.pagination.limit}
              onPageChange={(_event, nextPage) =>
                dispatch(setStudentAttendanceRecordPage(nextPage + 1))
              }
              onRowsPerPageChange={(event) =>
                dispatch(
                  setStudentAttendanceRecordPageSize(Number(event.target.value)),
                )
              }
              rowsPerPageOptions={[10, 20, 30, 50]}
            />
          </Stack>
        </Paper>
      ) : null}

      {tab === "staff" ? (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={2}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <FormTextField
                label="Search"
                value={staffSearch}
                onChange={(event) => setStaffSearch(event.target.value)}
                placeholder="Staff name or employee code"
              />
              <FormTextField
                label="Date"
                type="date"
                value={staffRecords.filters.date}
                onChange={(event) =>
                  dispatch(
                    setStaffAttendanceRecordFilters({
                      date: event.target.value,
                    }),
                  )
                }
                InputLabelProps={{ shrink: true }}
              />
              <FormTextField
                label="Department"
                value={staffRecords.filters.department}
                onChange={(event) =>
                  dispatch(
                    setStaffAttendanceRecordFilters({
                      department: event.target.value,
                    }),
                  )
                }
              />
              <FormTextField
                select
                label="Status"
                value={staffRecords.filters.status}
                onChange={(event) =>
                  dispatch(
                    setStaffAttendanceRecordFilters({
                      status: event.target.value,
                    }),
                  )
                }
                sx={{ maxWidth: { xs: "100%", md: 180 } }}
              >
                <MenuItem value="">All statuses</MenuItem>
                {staffAttendanceStatusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </FormTextField>
            </Stack>

            <AppDataTable
              columns={staffColumns}
              rows={staffRecords.list}
              emptyState="No staff attendance records match the selected filters."
            />

            <TablePagination
              component="div"
              count={staffRecords.pagination.total}
              page={Math.max(staffRecords.pagination.page - 1, 0)}
              rowsPerPage={staffRecords.pagination.limit}
              onPageChange={(_event, nextPage) =>
                dispatch(setStaffAttendanceRecordPage(nextPage + 1))
              }
              onRowsPerPageChange={(event) =>
                dispatch(
                  setStaffAttendanceRecordPageSize(Number(event.target.value)),
                )
              }
              rowsPerPageOptions={[10, 20, 30, 50]}
            />
          </Stack>
        </Paper>
      ) : null}

      {tab === "absent" ? (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={2}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <FormTextField
                label="Date"
                type="date"
                value={absentList.filters.date}
                onChange={(event) =>
                  dispatch(
                    setAbsentListFilters({
                      date: event.target.value,
                    }),
                  )
                }
                InputLabelProps={{ shrink: true }}
              />
              <FormTextField
                label="Class"
                value={absentList.filters.className}
                onChange={(event) =>
                  dispatch(
                    setAbsentListFilters({
                      className: event.target.value,
                    }),
                  )
                }
              />
              <FormTextField
                label="Section"
                value={absentList.filters.section}
                onChange={(event) =>
                  dispatch(
                    setAbsentListFilters({
                      section: event.target.value,
                    }),
                  )
                }
              />
            </Stack>

            <AppDataTable
              columns={absentColumns}
              rows={absentList.list}
              emptyState="No absent or exception records were found for the selected date."
            />
          </Stack>
        </Paper>
      ) : null}
    </Stack>
  );
};

export default AttendanceReportsPage;
