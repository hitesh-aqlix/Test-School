import { Chip } from "@mui/material";

const StaffStatusChip = ({ value, variant = "filled" }) => (
  <Chip
    size="small"
    label={value === "inactive" ? "Inactive" : "Active"}
    color={value === "inactive" ? "default" : "success"}
    variant={variant}
  />
);

export default StaffStatusChip;
