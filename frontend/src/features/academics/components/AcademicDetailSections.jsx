import { Grid, Paper, Stack, Typography } from "@mui/material";

import {
  formatAcademicFieldValue,
  getValueByPath,
} from "../academicsHelpers";

const AcademicDetailSections = ({ definition, record }) => (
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
                <Stack spacing={0.45}>
                  <Typography variant="overline" color="text.secondary">
                    {field.label}
                  </Typography>
                  <Typography variant="body1">
                    {formatAcademicFieldValue(
                      field,
                      getValueByPath(record, field.path),
                    )}
                  </Typography>
                </Stack>
              </Grid>
            ))}
          </Grid>
        </Stack>
      </Paper>
    ))}
  </Stack>
);

export default AcademicDetailSections;

