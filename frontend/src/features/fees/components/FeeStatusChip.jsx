import { Chip } from "@mui/material";

const colorByValue = {
  active: "success",
  inactive: "default",
  unpaid: "warning",
  partial: "info",
  paid: "success",
  posted: "success",
};

const formatLabel = (value = "") =>
  value
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const FeeStatusChip = ({ value, variant = "filled" }) => (
  <Chip
    label={formatLabel(value || "unknown")}
    size="small"
    color={colorByValue[value] ?? "default"}
    variant={variant}
  />
);

export default FeeStatusChip;
