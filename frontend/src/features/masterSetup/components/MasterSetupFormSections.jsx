import {
  FormControlLabel,
  Grid,
  MenuItem,
  Paper,
  Stack,
  Switch,
  Typography,
} from "@mui/material";

import FormTextField from "../../../components/forms/FormTextField";
import { getValueByPath } from "../masterSetupHelpers";

const FieldRenderer = ({ field, value, error, onChange }) => {
  if (field.type === "switch") {
    return (
      <FormControlLabel
        control={
          <Switch
            checked={Boolean(value)}
            onChange={(event) => onChange(field.path, event.target.checked)}
          />
        }
        label={field.label}
      />
    );
  }

  if (field.type === "select") {
    return (
      <FormTextField
        select
        label={field.label}
        value={value ?? ""}
        onChange={(event) => onChange(field.path, event.target.value)}
        error={Boolean(error)}
        helperText={error ?? field.helperText}
      >
        {(field.options ?? []).map((option) => (
          <MenuItem key={option.value || "empty"} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </FormTextField>
    );
  }

  return (
    <FormTextField
      label={field.label}
      value={value ?? ""}
      onChange={(event) => onChange(field.path, event.target.value)}
      error={Boolean(error)}
      helperText={error ?? field.helperText}
      type={field.type === "date" ? "date" : field.type === "number" ? "number" : "text"}
      placeholder={field.placeholder}
      multiline={field.type === "multiline"}
      rows={field.rows}
      InputLabelProps={field.type === "date" ? { shrink: true } : undefined}
    />
  );
};

export const MasterSetupFormSections = ({
  definition,
  values,
  errors,
  onChange,
}) => (
  <Stack spacing={2.5}>
    {definition.sections.map((section) => (
      <Paper key={section.title} sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack spacing={0.5}>
            <Typography variant="h6">{section.title}</Typography>
            <Typography variant="body2" color="text.secondary">
              {section.description}
            </Typography>
          </Stack>

          <Grid container spacing={2}>
            {section.fields.map((field) => {
              const value = getValueByPath(values, field.path);
              const error = errors[field.path];

              return (
                <Grid
                  item
                  xs={12}
                  md={field.fullWidth ? 12 : 6}
                  key={field.path}
                >
                  <FieldRenderer
                    field={field}
                    value={value}
                    error={error}
                    onChange={onChange}
                  />
                </Grid>
              );
            })}
          </Grid>
        </Stack>
      </Paper>
    ))}
  </Stack>
);

export default MasterSetupFormSections;
