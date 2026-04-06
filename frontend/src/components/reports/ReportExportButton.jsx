import React from "react";
import { Button, Menu, MenuItem, CircularProgress } from "@mui/material";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import { downloadCSV, convertToCSV } from "../../features/reports/reportsHelpers";

/**
 * Reusable Report Export Button Component
 * Supports CSV export with loading state
 */
export const ReportExportButton = ({
  data = [],
  filename = "report",
  columns = [],
  loading = false,
}) => {
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleExportCSV = () => {
    if (!data || data.length === 0) {
      alert("No data to export");
      return;
    }

    const columnIds = columns.map((col) => col.id);
    const csvContent = convertToCSV(data, columnIds);
    const timestamp = new Date().toISOString().split("T")[0];
    downloadCSV(csvContent, `${filename}_${timestamp}.csv`);
    handleClose();
  };

  return (
    <>
      <Button
        variant="outlined"
        startIcon={
          loading ? <CircularProgress size={20} /> : <FileDownloadIcon />
        }
        onClick={handleClick}
        disabled={loading || !data || data.length === 0}
      >
        Export
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
      >
        <MenuItem onClick={handleExportCSV}>
          Export as CSV
        </MenuItem>
      </Menu>
    </>
  );
};

export default ReportExportButton;
