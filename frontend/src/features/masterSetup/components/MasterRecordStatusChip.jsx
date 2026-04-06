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
};

const MasterRecordStatusChip = ({ value }) => {
  const config = statusConfig[value] ?? statusConfig.inactive;

  return (
    <Chip
      label={config.label}
      color={config.color}
      variant={config.variant}
      size="small"
    />
  );
};

export default MasterRecordStatusChip;
