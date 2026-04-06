import React from "react";
import {
  Box,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Paper,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";

/**
 * Reusable Report Filters Component
 * Supports date ranges, text filters, and dropdowns
 */
export const ReportFilters = ({
  filters,
  onFilterChange,
  onApplyFilters,
  onClear,
  filterConfig = [],
  loading = false,
}) => {
  const handleChange = (fieldName, value) => {
    onFilterChange({
      ...filters,
      [fieldName]: value,
    });
  };

  const handleClear = () => {
    onClear();
  };

  return (
    <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
      <Stack spacing={3}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: 2,
          }}
        >
          {filterConfig.map((field) => {
            const value = filters[field.name] || "";

            if (field.type === "text") {
              return (
                <TextField
                  key={field.name}
                  label={field.label}
                  value={value}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  size="small"
                  placeholder={field.placeholder}
                  disabled={loading}
                />
              );
            }

            if (field.type === "date") {
              return (
                <TextField
                  key={field.name}
                  label={field.label}
                  type="date"
                  value={value}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  disabled={loading}
                />
              );
            }

            if (field.type === "select") {
              return (
                <FormControl key={field.name} size="small" fullWidth>
                  <InputLabel>{field.label}</InputLabel>
                  <Select
                    name={field.name}
                    value={value}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    label={field.label}
                    disabled={loading}
                  >
                    <MenuItem value="">-- All --</MenuItem>
                    {field.options?.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              );
            }

            return null;
          })}
        </Box>

        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <Button
            variant="outlined"
            startIcon={<ClearIcon />}
            onClick={handleClear}
            disabled={loading}
          >
            Clear
          </Button>
          <Button
            variant="contained"
            startIcon={<SearchIcon />}
            onClick={onApplyFilters}
            disabled={loading}
          >
            {loading ? "Loading..." : "Apply Filters"}
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
};

export default ReportFilters;
