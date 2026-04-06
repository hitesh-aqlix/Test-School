import { Chip } from "@mui/material";

const colorByValue = {
  active: "success",
  inactive: "default",
  draft: "warning",
  posted: "success",
  cancelled: "default",
  pending: "warning",
  paid: "success",
  reversed: "error",
  void: "default",
};

const formatLabel = (value = "") =>
  value
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const ExpenseStatusChip = ({ value, variant = "filled" }) => (
  <Chip
    label={formatLabel(value || "unknown")}
    size="small"
    color={colorByValue[value] ?? "default"}
    variant={variant}
  />
);

export default ExpenseStatusChip;
