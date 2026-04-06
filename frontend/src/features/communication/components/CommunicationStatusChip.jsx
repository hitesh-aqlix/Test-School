import Chip from "@mui/material/Chip";

const colorByStatus = {
  draft: "default",
  published: "success",
  archived: "default",
};

const labelByStatus = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
};

const CommunicationStatusChip = ({ value }) => (
  <Chip
    size="small"
    variant={value === "published" ? "filled" : "outlined"}
    color={colorByStatus[value] ?? "default"}
    label={labelByStatus[value] ?? value ?? "Unknown"}
  />
);

export default CommunicationStatusChip;
