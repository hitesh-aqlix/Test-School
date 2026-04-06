import { Grid, Paper, Stack, Typography } from "@mui/material";

import AttendanceStatusChip from "./AttendanceStatusChip";

const AttendanceMonthlyGrid = ({ items = [] }) => (
  <Grid container spacing={1.25}>
    {items.map((item) => (
      <Grid item xs={6} sm={4} md={3} lg={2} xl={2} key={item.attendanceDateKey}>
        <Paper sx={{ p: 1.5, borderRadius: 3, height: "100%" }}>
          <Stack spacing={1}>
            <Typography variant="subtitle2">Day {item.day}</Typography>
            <AttendanceStatusChip value={item.attendanceStatus} />
            <Typography variant="caption" color="text.secondary">
              {item.remarks || (item.isMarked ? "Marked" : "Not marked")}
            </Typography>
          </Stack>
        </Paper>
      </Grid>
    ))}
  </Grid>
);

export default AttendanceMonthlyGrid;
