import { Chip } from "@mui/material";

const SchoolProfileStatusChip = ({ value }) => {
  const normalizedValue = `${value ?? "inactive"}`.toLowerCase();
  const color = normalizedValue === "active" ? "success" : "default";

  return (
    <Chip
      label={normalizedValue === "active" ? "Active" : "Inactive"}
      color={color}
      variant={normalizedValue === "active" ? "filled" : "outlined"}
      size="small"
    />
  );
};

export default SchoolProfileStatusChip;
