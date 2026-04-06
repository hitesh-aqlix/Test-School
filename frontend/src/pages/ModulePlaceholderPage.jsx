import { useState } from "react";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ChecklistRoundedIcon from "@mui/icons-material/ChecklistRounded";
import RocketLaunchRoundedIcon from "@mui/icons-material/RocketLaunchRounded";
import {
  Box,
  Button,
  Grid,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import PageHero from "../components/common/PageHero";
import AppDialog from "../components/dialogs/AppDialog";
import AppDataTable from "../components/tables/AppDataTable";

const foundationItems = [
  "Role-aware frontend route and navigation boundary is already enforced.",
  "Backend namespace is reserved for secure API integration and validation.",
  "This module is ready for service, slice, and form-layer expansion in the next phase.",
];

const deliveryItems = [
  "Build MongoDB models and REST endpoints for this domain.",
  "Add Redux data flows, async services, and mutation screens.",
  "Connect reporting, permissions, and audit-ready operational rules.",
];

const checklistColumns = [
  { key: "stage", label: "Stage" },
  { key: "focus", label: "Focus Area" },
];

const highlightCards = [
  {
    icon: AutoAwesomeRoundedIcon,
    title: "Premium shell already applied",
    description:
      "This module now inherits the upgraded sidebar, topbar, tables, forms, dialogs, and spacing system.",
  },
  {
    icon: ChecklistRoundedIcon,
    title: "Workflow boundaries preserved",
    description:
      "Routes, permissions, and architectural contracts stay stable while the presentation layer is upgraded.",
  },
  {
    icon: RocketLaunchRoundedIcon,
    title: "Ready for module delivery",
    description:
      "The design system is now strong enough to support future domain implementation without visual drift.",
  },
];

const ModulePlaceholderPage = ({ page }) => {
  const [notesOpen, setNotesOpen] = useState(false);

  const checklistRows = [
    {
      id: "api",
      stage: "Backend API",
      focus: `Create ${page.navLabel.toLowerCase()} models, controllers, services, and routes.`,
    },
    {
      id: "state",
      stage: "Redux State",
      focus: "Add slices, async thunks, and optimistic or server-synced data flows.",
    },
    {
      id: "ui",
      stage: "Frontend UX",
      focus: "Build list, detail, create/edit forms, filters, and role-safe actions.",
    },
  ];

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel="Premium SaaS module surface"
      />

      <Grid container spacing={3}>
        {highlightCards.map((item) => {
          const Icon = item.icon;

          return (
            <Grid item xs={12} md={4} key={item.title}>
              <Paper sx={{ p: 3, borderRadius: 6, height: "100%" }}>
                <Stack spacing={2}>
                  <Box
                    sx={{
                      width: 52,
                      height: 52,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: 4,
                      bgcolor: "rgba(14, 32, 88, 0.06)",
                      color: "secondary.main",
                    }}
                  >
                    <Icon />
                  </Box>
                  <Typography variant="h6">{item.title}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {item.description}
                  </Typography>
                </Stack>
              </Paper>
            </Grid>
          );
        })}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 6, height: "100%" }}>
            <Stack spacing={2}>
              <Typography variant="h6">Foundation already in place</Typography>
              <List disablePadding>
                {foundationItems.map((item) => (
                  <ListItem key={item} disableGutters>
                    <ListItemText primary={item} />
                  </ListItem>
                ))}
              </List>
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 6, height: "100%" }}>
            <Stack spacing={2}>
              <Typography variant="h6">Next delivery slice</Typography>
              <List disablePadding>
                {deliveryItems.map((item) => (
                  <ListItem key={item} disableGutters>
                    <ListItemText primary={item} />
                  </ListItem>
                ))}
              </List>
              <Button variant="outlined" onClick={() => setNotesOpen(true)}>
                View integration notes
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <Stack spacing={2}>
        <Typography variant="h6">Delivery checklist</Typography>
        <AppDataTable
          columns={checklistColumns}
          rows={checklistRows}
          emptyState="Checklist will appear when delivery planning starts."
        />
      </Stack>

      <AppDialog
        open={notesOpen}
        title={`${page.title} integration blueprint`}
        description="This placeholder is already connected to routing, sidebar visibility, and role-aware access. When the module is implemented, these contracts remain stable."
        confirmText="Close"
        cancelText="Dismiss"
        onClose={() => setNotesOpen(false)}
        onConfirm={() => setNotesOpen(false)}
      >
        <List disablePadding sx={{ pt: 0.5 }}>
          <ListItem disableGutters>
            <ListItemText primary="Add API services under `frontend/src/services` and expose thunks from the feature slice." />
          </ListItem>
          <ListItem disableGutters>
            <ListItemText primary="Attach backend endpoints under `backend/src/modules` with shared middleware and validators." />
          </ListItem>
          <ListItem disableGutters>
            <ListItemText primary="Keep role visibility aligned with the central navigation config so routes, menus, and dashboard links stay in sync." />
          </ListItem>
        </List>
      </AppDialog>
    </Stack>
  );
};

export default ModulePlaceholderPage;
