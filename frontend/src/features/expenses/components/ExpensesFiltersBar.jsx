import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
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

const ExpensesFiltersBar = ({
  title,
  description,
  searchValue = "",
  searchLabel = "Search",
  searchPlaceholder = "Search",
  onSearchChange,
  onReset,
  onAdd,
  addLabel = "Add record",
  filters = [],
  actions = null,
}) => (
  <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: "column", lg: "row" }}
        spacing={1.5}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", lg: "center" }}
      >
        <Stack spacing={0.5}>
          <Typography variant="h6">{title}</Typography>
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        </Stack>

        <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
          {actions}
          {onAdd ? (
            <Button variant="contained" onClick={onAdd}>
              {addLabel}
            </Button>
          ) : null}
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<RefreshRoundedIcon />}
            onClick={onReset}
          >
            Reset
          </Button>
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
                  <SearchRoundedIcon sx={{ color: "text.secondary" }} />
                </InputAdornment>
              ),
            }}
          />
        ) : null}

        {filters.map((filter) => (
          <FormTextField
            key={filter.key}
            select={Boolean(filter.options)}
            type={filter.type ?? "text"}
            label={filter.label}
            value={filter.value}
            onChange={(event) => filter.onChange(event.target.value)}
            placeholder={filter.placeholder}
            InputLabelProps={filter.type === "date" ? { shrink: true } : undefined}
            sx={filter.sx}
          >
            {(filter.options ?? []).map((option) => (
              <MenuItem key={`${filter.key}-${option.value}`} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </FormTextField>
        ))}
      </Stack>
    </Stack>
  </Paper>
);

export default ExpensesFiltersBar;
