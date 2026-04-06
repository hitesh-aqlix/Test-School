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
import { masterStatusOptions } from "../../../constants/masterSetup/masterSetupDefinitions";

const MasterSetupFiltersBar = ({
  definition,
  searchValue,
  status,
  onSearchChange,
  onStatusChange,
  onReset,
  onAddRecord,
  canCreate,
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
          <Typography variant="h6">{definition.pluralLabel} directory</Typography>
          <Typography variant="body2" color="text.secondary">
            Search, filter, and maintain {definition.pluralLabel.toLowerCase()} from one structured view.
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
          <Button
            variant="outlined"
            startIcon={<RestartAltRoundedIcon />}
            onClick={onReset}
          >
            Reset
          </Button>
          {canCreate ? (
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={onAddRecord}
            >
              Add {definition.singularLabel}
            </Button>
          ) : null}
        </Stack>
      </Stack>

      <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
        <FormTextField
          label={`Search ${definition.pluralLabel}`}
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={`Search by name, code, or description`}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
        <FormTextField
          select
          label="Status"
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          sx={{ maxWidth: { xs: "100%", md: 220 } }}
        >
          <MenuItem value="all">All statuses</MenuItem>
          {masterStatusOptions.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </FormTextField>
      </Stack>
    </Stack>
  </Paper>
);

export default MasterSetupFiltersBar;
