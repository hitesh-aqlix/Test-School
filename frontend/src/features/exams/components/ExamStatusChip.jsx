import { Chip } from "@mui/material";

const chipConfig = {
  draft: { color: "default", variant: "outlined" },
  scheduled: { color: "info", variant: "outlined" },
  published: { color: "primary", variant: "filled" },
  completed: { color: "success", variant: "outlined" },
  inactive: { color: "default", variant: "outlined" },
  finalized: { color: "success", variant: "outlined" },
  pass: { color: "success", variant: "filled" },
  fail: { color: "error", variant: "filled" },
  incomplete: { color: "warning", variant: "outlined" },
  absent: { color: "error", variant: "outlined" },
  exempt: { color: "info", variant: "outlined" },
  pending: { color: "warning", variant: "outlined" },
  present: { color: "success", variant: "outlined" },
};

const formatLabel = (value = "") =>
  value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const ExamStatusChip = ({ value, ...props }) => {
  const config = chipConfig[value] ?? { color: "default", variant: "outlined" };

  return <Chip label={formatLabel(value || "unknown")} size="small" {...config} {...props} />;
};

export default ExamStatusChip;
