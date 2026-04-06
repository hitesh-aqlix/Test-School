import Chip from "@mui/material/Chip";

const colorByPriority = {
  low: "default",
  normal: "default",
  high: "warning",
  urgent: "error",
};

const labelByPriority = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

const CommunicationPriorityChip = ({ value }) => (
  <Chip
    size="small"
    variant={value === "urgent" || value === "high" ? "filled" : "outlined"}
    color={colorByPriority[value] ?? "default"}
    label={labelByPriority[value] ?? value ?? "Normal"}
  />
);

export default CommunicationPriorityChip;
