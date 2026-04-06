import { Chip } from "@mui/material";

const statusConfig = {
  active: {
    label: "Active",
    color: "success",
    variant: "filled",
  },
  inactive: {
    label: "Inactive",
    color: "default",
    variant: "outlined",
  },
  completed: {
    label: "Completed",
    color: "info",
    variant: "outlined",
  },
};

const TransportStatusChip = ({ value }) => {
  const config = statusConfig[value] ?? {
    label: value || "Unknown",
    color: "default",
    variant: "outlined",
  };

  return (
    <Chip
      size="small"
      label={config.label}
      color={config.color}
      variant={config.variant}
    />
  );
};

export default TransportStatusChip;
