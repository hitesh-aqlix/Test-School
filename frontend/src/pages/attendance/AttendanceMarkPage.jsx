import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import PageHero from "../../components/common/PageHero";
import FormTextField from "../../components/forms/FormTextField";
import StaffAttendanceMarkingTable from "../../features/attendance/components/StaffAttendanceMarkingTable";
import StudentAttendanceMarkingTable from "../../features/attendance/components/StudentAttendanceMarkingTable";
import {
  fetchStaffAttendanceRegister,
  fetchStudentAttendanceRegister,
  markStaffAttendance,
  markStudentAttendance,
  setStaffRegisterFilters,
  setStudentRegisterFilters,
} from "../../features/attendance/attendanceSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const prepareEditableRows = (rows = [], keyField) =>
  rows.map((row) => ({
    ...row,
    [keyField]: row[keyField],
    originalAttendanceStatus: row.attendanceStatus,
  }));

const AttendanceMarkPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const [tab, setTab] = useState("students");
  const [studentRows, setStudentRows] = useState([]);
  const [staffRows, setStaffRows] = useState([]);
  const studentRegister = useAppSelector((state) => state.attendance.studentRegister);
  const staffRegister = useAppSelector((state) => state.attendance.staffRegister);

  useEffect(() => {
    setStudentRows(
      prepareEditableRows(studentRegister.data?.roster ?? [], "studentId"),
    );
  }, [studentRegister.data]);

  useEffect(() => {
    setStaffRows(prepareEditableRows(staffRegister.data?.roster ?? [], "staffId"));
  }, [staffRegister.data]);

  const handleLoadStudentRegister = () => {
    if (
      !studentRegister.filters.date ||
      !studentRegister.filters.className ||
      !studentRegister.filters.section
    ) {
      return;
    }

    dispatch(fetchStudentAttendanceRegister());
  };

  const handleLoadStaffRegister = () => {
    if (!staffRegister.filters.date) {
      return;
    }

    dispatch(fetchStaffAttendanceRegister());
  };

  const handleStudentStatusChange = (studentId, attendanceStatus) => {
    setStudentRows((current) =>
      current.map((row) =>
        row.studentId === studentId
          ? { ...row, attendanceStatus }
          : row,
      ),
    );
  };

  const handleStudentRemarksChange = (studentId, remarks) => {
    setStudentRows((current) =>
      current.map((row) =>
        row.studentId === studentId
          ? { ...row, remarks }
          : row,
      ),
    );
  };

  const handleStaffStatusChange = (staffId, attendanceStatus) => {
    setStaffRows((current) =>
      current.map((row) =>
        row.staffId === staffId ? { ...row, attendanceStatus } : row,
      ),
    );
  };

  const handleStaffRemarksChange = (staffId, remarks) => {
    setStaffRows((current) =>
      current.map((row) =>
        row.staffId === staffId ? { ...row, remarks } : row,
      ),
    );
  };

  const handleSaveStudentRegister = async () => {
    try {
      await dispatch(
        markStudentAttendance({
          date: studentRegister.filters.date,
          className: studentRegister.filters.className,
          section: studentRegister.filters.section,
          entries: studentRows.map((row) => ({
            studentId: row.studentId,
            attendanceStatus: row.attendanceStatus,
            remarks: row.remarks,
          })),
        }),
      ).unwrap();
    } catch {
      // The slice exposes the API error on the page.
    }
  };

  const handleSaveStaffRegister = async () => {
    try {
      await dispatch(
        markStaffAttendance({
          date: staffRegister.filters.date,
          entries: staffRows.map((row) => ({
            staffId: row.staffId,
            attendanceStatus: row.attendanceStatus,
            remarks: row.remarks,
          })),
        }),
      ).unwrap();
    } catch {
      // The slice exposes the API error on the page.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Mark Attendance"
        subtitle="Capture student and staff attendance from one workflow while keeping daily registers editable and audit-safe."
        chipLabel={tab === "students" ? "Student register" : "Staff register"}
      />

      {studentRegister.error && tab === "students" ? (
        <Alert severity="error">{studentRegister.error}</Alert>
      ) : null}
      {staffRegister.error && tab === "staff" ? (
        <Alert severity="error">{staffRegister.error}</Alert>
      ) : null}

      <Paper sx={{ borderRadius: 4 }}>
        <Tabs
          value={tab}
          onChange={(_event, nextValue) => setTab(nextValue)}
          sx={{ px: 2.5, pt: 1.5 }}
        >
          <Tab value="students" label="Student Attendance" />
          <Tab value="staff" label="Staff Attendance" />
        </Tabs>
      </Paper>

      {tab === "students" ? (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={2.5}>
            <Stack spacing={0.5}>
              <Typography variant="h6">Class Register</Typography>
              <Typography variant="body2" color="text.secondary">
                Load a class register by date, class, and section, then mark statuses for each student.
              </Typography>
            </Stack>

            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <FormTextField
                label="Attendance Date"
                type="date"
                value={studentRegister.filters.date}
                onChange={(event) =>
                  dispatch(
                    setStudentRegisterFilters({
                      date: event.target.value,
                    }),
                  )
                }
                InputLabelProps={{ shrink: true }}
              />
              <FormTextField
                label="Class"
                value={studentRegister.filters.className}
                onChange={(event) =>
                  dispatch(
                    setStudentRegisterFilters({
                      className: event.target.value,
                    }),
                  )
                }
                placeholder="Grade 10"
              />
              <FormTextField
                label="Section"
                value={studentRegister.filters.section}
                onChange={(event) =>
                  dispatch(
                    setStudentRegisterFilters({
                      section: event.target.value,
                    }),
                  )
                }
                placeholder="A"
              />
              <Button variant="outlined" onClick={handleLoadStudentRegister}>
                Load Register
              </Button>
            </Stack>

            <StudentAttendanceMarkingTable
              rows={studentRows}
              onStatusChange={handleStudentStatusChange}
              onRemarksChange={handleStudentRemarksChange}
            />

            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary">
                {studentRegister.data?.summary?.totalMarked ?? 0} students already marked for this register.
              </Typography>
              <Button
                variant="contained"
                onClick={handleSaveStudentRegister}
                disabled={
                  studentRows.length === 0 ||
                  studentRegister.mutationStatus === "loading"
                }
              >
                {studentRegister.mutationStatus === "loading"
                  ? "Saving..."
                  : "Save Student Attendance"}
              </Button>
            </Stack>
          </Stack>
        </Paper>
      ) : (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={2.5}>
            <Stack spacing={0.5}>
              <Typography variant="h6">Staff Register</Typography>
              <Typography variant="body2" color="text.secondary">
                Load the day’s staff register and record present, late, remote, or exception statuses.
              </Typography>
            </Stack>

            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <FormTextField
                label="Attendance Date"
                type="date"
                value={staffRegister.filters.date}
                onChange={(event) =>
                  dispatch(
                    setStaffRegisterFilters({
                      date: event.target.value,
                    }),
                  )
                }
                InputLabelProps={{ shrink: true }}
              />
              <Button variant="outlined" onClick={handleLoadStaffRegister}>
                Load Register
              </Button>
            </Stack>

            <StaffAttendanceMarkingTable
              rows={staffRows}
              onStatusChange={handleStaffStatusChange}
              onRemarksChange={handleStaffRemarksChange}
            />

            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary">
                {staffRegister.data?.summary?.totalMarked ?? 0} staff members already marked for this date.
              </Typography>
              <Button
                variant="contained"
                onClick={handleSaveStaffRegister}
                disabled={
                  staffRows.length === 0 ||
                  staffRegister.mutationStatus === "loading"
                }
              >
                {staffRegister.mutationStatus === "loading"
                  ? "Saving..."
                  : "Save Staff Attendance"}
              </Button>
            </Stack>
          </Stack>
        </Paper>
      )}
    </Stack>
  );
};

export default AttendanceMarkPage;
