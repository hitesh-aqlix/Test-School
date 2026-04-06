import { Chip } from "@mui/material";

const statusConfig = {
  active: {
    label: "Active",
    color: "success",
  },
  inactive: {
    label: "Inactive",
    color: "default",
  },
};

const AcademicStatusChip = ({ value }) => {
  const config = statusConfig[value] ?? {
    label: value || "Unknown",
    color: "default",
  };

  return (
    <Chip
      size="small"
      label={config.label}
      color={config.color}
      variant={config.color === "default" ? "outlined" : "filled"}
    />
  );
};

export default AcademicStatusChip;

