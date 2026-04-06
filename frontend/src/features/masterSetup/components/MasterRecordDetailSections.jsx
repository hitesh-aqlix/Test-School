import { Grid, Paper, Stack, Typography } from "@mui/material";

import {
  formatAuditTimestamp,
  formatMasterFieldValue,
  getValueByPath,
} from "../masterSetupHelpers";

const DetailItem = ({ label, value }) => (
  <Stack spacing={0.35}>
    <Typography variant="overline" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="body2">{value}</Typography>
  </Stack>
);

const MasterRecordDetailSections = ({ definition, record }) => (
  <Stack spacing={2.5}>
    {definition.sections.map((section) => (
      <Paper key={section.title} sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.25}>
          <Stack spacing={0.5}>
            <Typography variant="h6">{section.title}</Typography>
            <Typography variant="body2" color="text.secondary">
              {section.description}
            </Typography>
          </Stack>
          <Grid container spacing={2.25}>
            {section.fields.map((field) => (
              <Grid
                item
                xs={12}
                md={field.fullWidth ? 12 : 6}
                key={field.path}
              >
                <DetailItem
                  label={field.label}
                  value={formatMasterFieldValue(
                    field,
                    getValueByPath(record, field.path),
                  )}
                />
              </Grid>
            ))}
          </Grid>
        </Stack>
      </Paper>
    ))}

    <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
      <Stack spacing={2.25}>
        <Typography variant="h6">Audit</Typography>
        <Grid container spacing={2.25}>
          <Grid item xs={12} md={6}>
            <DetailItem
              label="Created"
              value={formatAuditTimestamp(record.createdAt)}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <DetailItem
              label="Last Updated"
              value={formatAuditTimestamp(record.updatedAt)}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <DetailItem
              label="Record Status"
              value={record.status === "active" ? "Active" : "Inactive"}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <DetailItem
              label="Sort Order"
              value={record.sortOrder ?? 0}
            />
          </Grid>
        </Grid>
      </Stack>
    </Paper>
  </Stack>
);

export default MasterRecordDetailSections;
