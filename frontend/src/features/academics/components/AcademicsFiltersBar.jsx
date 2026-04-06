import { Button, MenuItem, Paper, Stack, Typography } from "@mui/material";

import FormTextField from "../../../components/forms/FormTextField";
import { academicStatusOptions } from "../../../constants/academics/academicsDefinitions";

const AcademicsFiltersBar = ({
  definition,
  searchValue,
  filters,
  onSearchChange,
  onFilterChange,
  onReset,
  onAddRecord,
  canCreate,
}) => (
  <Paper sx={{ p: { xs: 2.25, md: 2.75 }, borderRadius: 4 }}>
    <Stack spacing={2}>
      <Stack
        direction={{ xs: "column", lg: "row" }}
        justifyContent="space-between"
        spacing={1.5}
      >
        <Stack spacing={0.5}>
          <Typography variant="h6">{definition.pluralLabel} filters</Typography>
          <Typography variant="body2" color="text.secondary">
            Refine records by academic year, class, section, and lifecycle status.
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
          <Button variant="text" onClick={onReset}>
            Reset filters
          </Button>
          {canCreate ? (
            <Button variant="contained" onClick={onAddRecord}>
              Add {definition.singularLabel}
            </Button>
          ) : null}
        </Stack>
      </Stack>

      <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
        <FormTextField
          label="Search"
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={`Search ${definition.pluralLabel.toLowerCase()}`}
        />
        <FormTextField
          label="Academic Year"
          value={filters.academicYear}
          onChange={(event) =>
            onFilterChange({
              academicYear: event.target.value,
            })
          }
          placeholder="2026-2027"
        />
        <FormTextField
          label="Class"
          value={filters.className}
          onChange={(event) =>
            onFilterChange({
              className: event.target.value,
            })
          }
          placeholder="Grade 10"
        />
        <FormTextField
          label="Section"
          value={filters.section}
          onChange={(event) =>
            onFilterChange({
              section: event.target.value,
            })
          }
          placeholder="A"
        />
        <FormTextField
          select
          label="Status"
          value={filters.status}
          onChange={(event) =>
            onFilterChange({
              status: event.target.value,
            })
          }
          sx={{ minWidth: { xs: "100%", md: 160 } }}
        >
          <MenuItem value="all">All</MenuItem>
          {academicStatusOptions.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </FormTextField>
      </Stack>
    </Stack>
  </Paper>
);

export default AcademicsFiltersBar;

