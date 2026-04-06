import {
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  MenuItem,
} from "@mui/material";

import FormTextField from "../../../components/forms/FormTextField";
import AttendanceStatusChip from "./AttendanceStatusChip";
import { studentAttendanceStatusOptions } from "../attendanceHelpers";

const StudentAttendanceMarkingTable = ({
  rows = [],
  onStatusChange,
  onRemarksChange,
}) => (
  <TableContainer component={Paper}>
    <Table size="small" stickyHeader>
      <TableHead>
        <TableRow>
          <TableCell>Student</TableCell>
          <TableCell>Academic</TableCell>
          <TableCell>Status</TableCell>
          <TableCell>Previous</TableCell>
          <TableCell>Remarks</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5} sx={{ py: 6 }}>
              <Typography variant="body2" color="text.secondary" align="center">
                Load a class register to begin marking attendance.
              </Typography>
            </TableCell>
          </TableRow>
        ) : (
          rows.map((row) => (
            <TableRow key={row.studentId} hover>
              <TableCell>
                <Stack spacing={0.35}>
                  <Typography variant="subtitle2">{row.studentName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Admission #{row.admissionNumber}
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell>
                <Stack spacing={0.35}>
                  <Typography variant="body2">
                    {row.className} {row.section ? `(${row.section})` : ""}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Roll no: {row.rollNumber || "N/A"}
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell sx={{ minWidth: 180 }}>
                <FormTextField
                  select
                  value={row.attendanceStatus}
                  onChange={(event) =>
                    onStatusChange(row.studentId, event.target.value)
                  }
                >
                  {studentAttendanceStatusOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </FormTextField>
              </TableCell>
              <TableCell>
                <AttendanceStatusChip
                  value={row.isMarked ? row.originalAttendanceStatus : null}
                />
              </TableCell>
              <TableCell sx={{ minWidth: 220 }}>
                <FormTextField
                  value={row.remarks}
                  onChange={(event) =>
                    onRemarksChange(row.studentId, event.target.value)
                  }
                  placeholder="Optional note"
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  </TableContainer>
);

export default StudentAttendanceMarkingTable;
