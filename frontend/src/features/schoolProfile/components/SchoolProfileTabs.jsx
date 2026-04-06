import { useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Grid,
  Link,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import { formatDate, formatDateTime } from "../../../utils/formatting";
import SchoolProfileStatusChip from "./SchoolProfileStatusChip";

const tabValues = [
  { value: "overview", label: "Overview" },
  { value: "contacts", label: "Contacts" },
  { value: "audit", label: "Audit" },
];

const DetailItem = ({ label, value }) => (
  <Box>
    <Typography variant="overline" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="body1">{value || "Not available"}</Typography>
  </Box>
);

const DetailSection = ({ title, subtitle, children }) => (
  <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 5 }}>
    <Stack spacing={2}>
      <Box>
        <Typography variant="h6">{title}</Typography>
        {subtitle ? (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        ) : null}
      </Box>
      {children}
    </Stack>
  </Paper>
);

const SchoolProfileTabs = ({ schoolProfile }) => {
  const [tab, setTab] = useState("overview");

  const academicYearLabel = useMemo(
    () =>
      `${formatDate(schoolProfile.academicYearStart)} - ${formatDate(
        schoolProfile.academicYearEnd,
      )}`,
    [schoolProfile.academicYearEnd, schoolProfile.academicYearStart],
  );

  return (
    <Stack spacing={3}>
      <Paper sx={{ borderRadius: 5 }}>
        <Tabs
          value={tab}
          onChange={(_event, nextValue) => setTab(nextValue)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ px: 1.5, pt: 1 }}
        >
          {tabValues.map((item) => (
            <Tab key={item.value} value={item.value} label={item.label} />
          ))}
        </Tabs>
      </Paper>

      {tab === "overview" ? (
        <Stack spacing={3}>
          <DetailSection
            title="School identity"
            subtitle="Core branding, school codes, and current operational status."
          >
            <Stack direction={{ xs: "column", md: "row" }} spacing={2.5}>
              <Box
                sx={{
                  width: 108,
                  height: 108,
                  borderRadius: 5,
                  overflow: "hidden",
                  bgcolor: "rgba(14, 32, 88, 0.05)",
                  border: "1px solid rgba(14, 32, 88, 0.08)",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                {schoolProfile.logo ? (
                  <Box
                    component="img"
                    src={schoolProfile.logo}
                    alt={`${schoolProfile.schoolName} logo`}
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      bgcolor: "common.white",
                    }}
                  />
                ) : (
                  <Avatar
                    variant="rounded"
                    sx={{
                      width: 68,
                      height: 68,
                      bgcolor: "secondary.main",
                      color: "common.white",
                    }}
                  >
                    {schoolProfile.schoolName?.slice?.(0, 2)?.toUpperCase() ?? "SC"}
                  </Avatar>
                )}
              </Box>
              <Grid container spacing={2} sx={{ flexGrow: 1 }}>
                <Grid item xs={12} md={4}>
                  <DetailItem label="School name" value={schoolProfile.schoolName} />
                </Grid>
                <Grid item xs={12} md={4}>
                  <DetailItem label="School code" value={schoolProfile.schoolCode} />
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box>
                    <Typography variant="overline" color="text.secondary">
                      Status
                    </Typography>
                    <Box sx={{ pt: 0.5 }}>
                      <SchoolProfileStatusChip value={schoolProfile.status} />
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <DetailItem
                    label="Affiliation number"
                    value={schoolProfile.affiliationNumber}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <DetailItem
                    label="Registration number"
                    value={schoolProfile.registrationNumber}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <DetailItem label="Academic year" value={academicYearLabel} />
                </Grid>
              </Grid>
            </Stack>
          </DetailSection>

          <DetailSection
            title="Management ownership"
            subtitle="Primary administrative ownership for this school record."
          >
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <DetailItem
                  label="Management contact"
                  value={schoolProfile.managementContactName}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <DetailItem
                  label="Management phone"
                  value={schoolProfile.managementContactPhone}
                />
              </Grid>
            </Grid>
          </DetailSection>
        </Stack>
      ) : null}

      {tab === "contacts" ? (
        <Stack spacing={3}>
          <DetailSection
            title="Communication channels"
            subtitle="Official school contact points used across modules and communications."
          >
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <DetailItem label="Email" value={schoolProfile.email} />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem label="Phone" value={schoolProfile.phone} />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Alternate phone"
                  value={schoolProfile.alternatePhone}
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="overline" color="text.secondary">
                  Website
                </Typography>
                <Typography variant="body1">
                  {schoolProfile.website ? (
                    <Link href={schoolProfile.website} target="_blank" rel="noreferrer">
                      {schoolProfile.website}
                    </Link>
                  ) : (
                    "Not available"
                  )}
                </Typography>
              </Grid>
            </Grid>
          </DetailSection>

          <DetailSection
            title="Address"
            subtitle="Operational address and school location details."
          >
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <DetailItem label="Address" value={schoolProfile.address} />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem label="City" value={schoolProfile.city} />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem label="State" value={schoolProfile.state} />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem label="Country" value={schoolProfile.country} />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem label="Pincode" value={schoolProfile.pincode} />
              </Grid>
            </Grid>
          </DetailSection>
        </Stack>
      ) : null}

      {tab === "audit" ? (
        <DetailSection
          title="Audit trail"
          subtitle="Lifecycle timestamps and operator references for the school profile."
        >
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <DetailItem
                label="Created at"
                value={formatDateTime(schoolProfile.createdAt)}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <DetailItem
                label="Updated at"
                value={formatDateTime(schoolProfile.updatedAt)}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <DetailItem
                label="Deactivated at"
                value={formatDateTime(schoolProfile.deactivatedAt)}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <DetailItem label="Created by" value={schoolProfile.createdBy} />
            </Grid>
            <Grid item xs={12} md={6}>
              <DetailItem label="Updated by" value={schoolProfile.updatedBy} />
            </Grid>
            <Grid item xs={12} md={6}>
              <DetailItem label="Deactivated by" value={schoolProfile.deactivatedBy} />
            </Grid>
          </Grid>
        </DetailSection>
      ) : null}
    </Stack>
  );
};

export default SchoolProfileTabs;
