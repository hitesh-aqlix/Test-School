import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import {
  Button,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import FormTextField from "../../../components/forms/FormTextField";
import {
  dayOptions,
  timetableStatusOptions,
} from "../../../constants/timetable/timetableConstants";

const TimetableFiltersBar = ({
  title,
  description,
  searchLabel = "Search",
  searchValue,
  searchPlaceholder = "Search",
  onSearchChange,
  filters = [],
  onReset,
  onAdd,
  addLabel,
}) => (
  <Paper sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 4 }}>
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={1.25}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
      >
        <Stack spacing={0.5}>
          <Typography variant="h6">{title}</Typography>
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
          <Button variant="outlined" startIcon={<RestartAltRoundedIcon />} onClick={onReset}>
            Reset
          </Button>
          {onAdd ? (
            <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={onAdd}>
              {addLabel}
            </Button>
          ) : null}
        </Stack>
      </Stack>

      <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} flexWrap="wrap" useFlexGap>
        {onSearchChange ? (
          <FormTextField
            label={searchLabel}
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
        ) : null}
        {filters.map((filter) => (
          <FormTextField
            key={filter.key}
            select={filter.type === "select"}
            label={filter.label}
            value={filter.value}
            onChange={(event) => filter.onChange(event.target.value)}
            placeholder={filter.placeholder}
            sx={filter.sx}
          >
            {filter.type === "select"
              ? (filter.options ?? []).map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))
              : null}
          </FormTextField>
        ))}
      </Stack>
    </Stack>
  </Paper>
);

export const createStatusFilter = (value, onChange) => ({
  key: "status",
  label: "Status",
  type: "select",
  value,
  onChange,
  options: [{ value: "all", label: "All statuses" }, ...timetableStatusOptions],
  sx: { maxWidth: { xs: "100%", md: 180 } },
});

export const createDayFilter = (value, onChange) => ({
  key: "dayOfWeek",
  label: "Day",
  type: "select",
  value,
  onChange,
  options: [{ value: "", label: "All days" }, ...dayOptions],
  sx: { maxWidth: { xs: "100%", md: 180 } },
});

export default TimetableFiltersBar;
