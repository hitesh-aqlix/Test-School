import {
  Button,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import FormTextField from "../../../components/forms/FormTextField";

const TransportFiltersBar = ({
  title,
  description,
  searchValue,
  onSearchChange,
  onReset,
  onAdd,
  addLabel = "Add Record",
  filters = [],
}) => (
  <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: "column", lg: "row" }}
        justifyContent="space-between"
        spacing={2}
        alignItems={{ xs: "flex-start", lg: "center" }}
      >
        <Stack spacing={0.5}>
          <Typography variant="h6">{title}</Typography>
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        </Stack>

        <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
          <Button variant="text" color="inherit" onClick={onReset}>
            Reset
          </Button>
          {onAdd ? (
            <Button variant="contained" onClick={onAdd}>
              {addLabel}
            </Button>
          ) : null}
        </Stack>
      </Stack>

      <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} flexWrap="wrap" useFlexGap>
        <FormTextField
          label="Search"
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search records"
          sx={{ flex: 1, minWidth: { xs: "100%", md: 260 } }}
        />

        {filters.map((filter) => (
          <FormTextField
            key={filter.key}
            select={Boolean(filter.options)}
            label={filter.label}
            value={filter.value}
            onChange={(event) => filter.onChange(event.target.value)}
            sx={{ minWidth: { xs: "100%", md: 180 }, ...(filter.sx ?? {}) }}
          >
            {(filter.options ?? []).map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </FormTextField>
        ))}
      </Stack>
    </Stack>
  </Paper>
);

export default TransportFiltersBar;
