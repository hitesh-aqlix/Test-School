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

import {
  recordStatusOptions,
  studentStatusOptions,
} from "../studentHelpers";

const StudentFiltersBar = ({
  filters,
  searchValue,
  onSearchChange,
  onFilterChange,
  onReset,
  onAddStudent,
  canCreate,
}) => {
  const activeFilters = [
    filters.status ? `Status: ${filters.status}` : null,
    filters.studentStatus ? `Student: ${filters.studentStatus}` : null,
    filters.className ? `Class: ${filters.className}` : null,
    filters.section ? `Section: ${filters.section}` : null,
    filters.academicYear ? `Year: ${filters.academicYear}` : null,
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
            Find students by name, admission number, class, section, or status.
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
          {canCreate ? (
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={onAddStudent}
            >
              Admit student
            </Button>
          ) : null}
        </Stack>
      </Stack>

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            label="Search students"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Name, admission no, roll no..."
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <TextField
            fullWidth
            select
            label="Record status"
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
        <Grid item xs={12} sm={6} md={2}>
          <TextField
            fullWidth
            select
            label="Student status"
            value={filters.studentStatus}
            onChange={(event) =>
              onFilterChange("studentStatus", event.target.value)
            }
          >
            <MenuItem value="">All</MenuItem>
            {studentStatusOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <TextField
            fullWidth
            label="Class"
            value={filters.className}
            onChange={(event) => onFilterChange("className", event.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={1}>
          <TextField
            fullWidth
            label="Section"
            value={filters.section}
            onChange={(event) => onFilterChange("section", event.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={1}>
          <TextField
            fullWidth
            label="Year"
            value={filters.academicYear}
            onChange={(event) =>
              onFilterChange("academicYear", event.target.value)
            }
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

export default StudentFiltersBar;
