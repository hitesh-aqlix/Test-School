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
import { getValueByPath } from "../academicsHelpers";

const renderField = ({ field, value, error, onChange }) => {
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
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </FormTextField>
    );
  }

  return (
    <FormTextField
      label={field.label}
      type={field.type === "number" || field.type === "date" ? field.type : "text"}
      value={value ?? ""}
      onChange={(event) => onChange(field.path, event.target.value)}
      error={Boolean(error)}
      helperText={error ?? field.helperText}
      placeholder={field.placeholder}
      multiline={field.type === "multiline" || field.type === "array"}
      rows={field.rows ?? (field.type === "array" ? 3 : undefined)}
      InputLabelProps={field.type === "date" ? { shrink: true } : undefined}
    />
  );
};

const AcademicFormSections = ({ definition, values, errors, onChange }) => (
  <Stack spacing={3}>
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
            {section.fields.map((field) => (
              <Grid
                item
                xs={12}
                md={field.fullWidth ? 12 : 6}
                key={field.path}
              >
                {renderField({
                  field,
                  value: getValueByPath(values, field.path),
                  error: errors[field.path],
                  onChange,
                })}
              </Grid>
            ))}
          </Grid>
        </Stack>
      </Paper>
    ))}
  </Stack>
);

export default AcademicFormSections;
