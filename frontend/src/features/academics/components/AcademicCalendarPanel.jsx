import { Chip, Stack, Typography } from "@mui/material";

import AppDataTable from "../../../components/tables/AppDataTable";
import { formatAcademicTimelineRange } from "../academicsHelpers";

const AcademicCalendarPanel = ({
  items = [],
  emptyState = "No academic calendar items are available for the selected range.",
}) => {
  const columns = [
    {
      key: "title",
      label: "Calendar Item",
      render: (_value, row) => (
        <Stack spacing={0.45}>
          <Typography variant="subtitle2">{row.title}</Typography>
          <Typography variant="body2" color="text.secondary">
            {row.category}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "window",
      label: "Date Window",
      render: (_value, row) =>
        formatAcademicTimelineRange(row.startDate, row.endDate),
    },
    {
      key: "scope",
      label: "Scope",
      render: (value, row) => (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Chip size="small" label={row.type === "event" ? "Event" : "Holiday"} />
          <Chip size="small" variant="outlined" label={value || "General"} />
        </Stack>
      ),
    },
    {
      key: "classScope",
      label: "Class Context",
      render: (_value, row) =>
        row.className
          ? `${row.className}${row.section ? ` (${row.section})` : ""}`
          : "Whole school",
    },
  ];

  const rows = items.map((item) => ({
    ...item,
    window: item.startDate,
    classScope: item.className,
  }));

  return <AppDataTable columns={columns} rows={rows} emptyState={emptyState} />;
};

export default AcademicCalendarPanel;

