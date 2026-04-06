import { Chip } from "@mui/material";

const colorMap = {
  active: "success",
  inactive: "default",
  enrolled: "success",
  promoted: "primary",
  graduated: "secondary",
  transferred: "warning",
  alumni: "info",
  suspended: "error",
};

const toLabel = (value = "") =>
  value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const StudentStatusChip = ({ value, variant = "filled" }) => (
  <Chip
    size="small"
    label={toLabel(value)}
    color={colorMap[value] ?? "default"}
    variant={variant}
  />
);

export default StudentStatusChip;

