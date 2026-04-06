import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import {
  Button,
  Chip,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { recordStatusOptions } from "../staffHelpers";

const StaffFiltersBar = ({
  filters,
  searchValue,
  onSearchChange,
  onFilterChange,
  onReset,
  onAddStaff,
}) => {
  const activeFilters = [
    filters.status ? `Status: ${filters.status}` : null,
    filters.department ? `Department: ${filters.department}` : null,
    filters.designation ? `Designation: ${filters.designation}` : null,
  ].filter(Boolean);

  return (
    <Paper sx={{ p: 3, borderRadius: 6 }}>
      <Stack spacing={2.5}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
      >
        <div>
          <Typography variant="h6">Search and filter</Typography>
          <Typography variant="body2" color="text.secondary">
            Find staff members by name, employee code, department, designation, or status.
          </Typography>
        </div>
        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            onClick={onReset}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={onAddStaff}
          >
            Add staff
          </Button>
        </Stack>
      </Stack>

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            label="Search staff"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Name, employee code, email..."
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <TextField
            fullWidth
            select
            label="Status"
            value={filters.status}
            onChange={(event) => onFilterChange("status", event.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            {recordStatusOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            fullWidth
            label="Department"
            value={filters.department}
            onChange={(event) => onFilterChange("department", event.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            fullWidth
            label="Designation"
            value={filters.designation}
            onChange={(event) => onFilterChange("designation", event.target.value)}
          />
        </Grid>
      </Grid>

      {activeFilters.length > 0 ? (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {activeFilters.map((filter) => (
            <Chip key={filter} label={filter} color="primary" variant="outlined" />
          ))}
        </Stack>
      ) : null}
      </Stack>
    </Paper>
  );
};

export default StaffFiltersBar;
