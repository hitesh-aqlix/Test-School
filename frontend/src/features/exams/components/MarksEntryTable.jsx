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
import { subjectAttendanceOptions } from "../../../constants/exams/examsConstants";
import { formatPercentage } from "../examsHelpers";
import ExamStatusChip from "./ExamStatusChip";

const MarksEntryTable = ({
  roster = [],
  readOnly = false,
  onChange,
}) => {
  if (roster.length === 0) {
    return (
      <Paper sx={{ p: 3, borderRadius: 4 }}>
        <Typography variant="body2" color="text.secondary">
          No students are mapped to the selected exam schedule yet.
        </Typography>
      </Paper>
    );
  }

  return (
    <TableContainer component={Paper} sx={{ borderRadius: 4 }}>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell sx={{ minWidth: 220 }}>Student</TableCell>
            <TableCell sx={{ minWidth: 180 }}>Register</TableCell>
            {roster[0]?.subjectResults?.map((subject) => (
              <TableCell key={`${subject.subjectCode || subject.subjectName}-marks`} sx={{ minWidth: 240 }}>
                <Stack spacing={0.45}>
                  <Typography variant="subtitle2">{subject.subjectName}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {subject.maxMarks} max | Pass {subject.passMarks}
                  </Typography>
                </Stack>
              </TableCell>
            ))}
            <TableCell sx={{ minWidth: 180 }}>Summary</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {roster.map((student) => (
            <TableRow key={student.studentId} hover>
              <TableCell>
                <Stack spacing={0.45}>
                  <Typography variant="subtitle2">{student.studentName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Admission #{student.admissionNumber || "N/A"}
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell>
                <Stack spacing={0.45}>
                  <Typography variant="body2">Roll no: {student.rollNumber || "N/A"}</Typography>
                  <ExamStatusChip value={student.resultSummary?.status ?? "draft"} />
                </Stack>
              </TableCell>
              {student.subjectResults.map((subject) => (
                <TableCell key={`${student.studentId}-${subject.subjectCode || subject.subjectName}`}>
                  <Stack spacing={1}>
                    <FormTextField
                      select
                      label="Attendance"
                      value={subject.attendanceStatus}
                      onChange={(event) =>
                        onChange?.({
                          studentId: student.studentId,
                          subjectKey: subject.subjectCode || subject.subjectName,
                          field: "attendanceStatus",
                          value: event.target.value,
                        })
                      }
                      disabled={readOnly}
                    >
                      {subjectAttendanceOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </FormTextField>
                    <FormTextField
                      label="Marks"
                      type="number"
                      value={subject.obtainedMarks ?? ""}
                      onChange={(event) =>
                        onChange?.({
                          studentId: student.studentId,
                          subjectKey: subject.subjectCode || subject.subjectName,
                          field: "obtainedMarks",
                          value: event.target.value,
                        })
                      }
                      disabled={readOnly || subject.attendanceStatus === "exempt"}
                    />
                    <FormTextField
                      label="Grade"
                      value={subject.grade ?? ""}
                      onChange={(event) =>
                        onChange?.({
                          studentId: student.studentId,
                          subjectKey: subject.subjectCode || subject.subjectName,
                          field: "grade",
                          value: event.target.value,
                        })
                      }
                      disabled={readOnly}
                    />
                    <ExamStatusChip value={subject.resultStatus} />
                  </Stack>
                </TableCell>
              ))}
              <TableCell>
                <Stack spacing={0.6}>
                  <Typography variant="body2">
                    Total: {student.resultSummary?.totalObtainedMarks ?? 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatPercentage(student.resultSummary?.percentage)}
                  </Typography>
                  <ExamStatusChip value={student.resultSummary?.overallResult ?? "incomplete"} />
                </Stack>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default MarksEntryTable;
