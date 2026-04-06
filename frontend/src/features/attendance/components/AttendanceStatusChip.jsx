import { Chip } from "@mui/material";

import { formatAttendanceStatusLabel } from "../attendanceHelpers";

const statusConfig = {
  present: { color: "success", variant: "filled" },
  absent: { color: "error", variant: "filled" },
  late: { color: "warning", variant: "filled" },
  excused: { color: "info", variant: "outlined" },
  "half-day": { color: "warning", variant: "outlined" },
  leave: { color: "default", variant: "outlined" },
  remote: { color: "info", variant: "filled" },
};

const AttendanceStatusChip = ({ value }) => {
  if (!value) {
    return <Chip label="Unmarked" size="small" variant="outlined" />;
  }

  const config = statusConfig[value] ?? statusConfig.leave;

  return (
    <Chip
      label={formatAttendanceStatusLabel(value)}
      size="small"
      color={config.color}
      variant={config.variant}
    />
  );
};

export default AttendanceStatusChip;
