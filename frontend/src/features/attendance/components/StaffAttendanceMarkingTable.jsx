import {
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import FormTextField from "../../../components/forms/FormTextField";
import AttendanceStatusChip from "./AttendanceStatusChip";
import { staffAttendanceStatusOptions } from "../attendanceHelpers";

const StaffAttendanceMarkingTable = ({
  rows = [],
  onStatusChange,
  onRemarksChange,
}) => (
  <TableContainer component={Paper}>
    <Table size="small" stickyHeader>
      <TableHead>
        <TableRow>
          <TableCell>Staff Member</TableCell>
          <TableCell>Department</TableCell>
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
                Load the staff register to mark attendance.
              </Typography>
            </TableCell>
          </TableRow>
        ) : (
          rows.map((row) => (
            <TableRow key={row.staffId} hover>
              <TableCell>
                <Stack spacing={0.35}>
                  <Typography variant="subtitle2">{row.staffName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Employee code: {row.employeeCode}
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell>
                <Stack spacing={0.35}>
                  <Typography variant="body2">{row.department || "No department"}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {row.designation || "No designation"}
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell sx={{ minWidth: 180 }}>
                <FormTextField
                  select
                  value={row.attendanceStatus}
                  onChange={(event) =>
                    onStatusChange(row.staffId, event.target.value)
                  }
                >
                  {staffAttendanceStatusOptions.map((option) => (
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
                    onRemarksChange(row.staffId, event.target.value)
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

export default StaffAttendanceMarkingTable;
