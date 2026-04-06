import { Link as RouterLink } from "react-router-dom";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import {
  Box,
  Button,
  Chip,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import PageHero from "../../components/common/PageHero";
import { masterSetupGroups } from "../../constants/masterSetup/masterSetupDefinitions";

const MasterSetupLandingPage = ({ page }) => (
  <Stack spacing={3}>
    <PageHero
      eyebrow={page.section}
      title={page.title}
      subtitle={page.description}
      chipLabel="Shared configuration workspace"
    />

    {masterSetupGroups.map((group) => (
      <Paper key={group.title} sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack spacing={0.5}>
            <Typography variant="h6">{group.title}</Typography>
            <Typography variant="body2" color="text.secondary">
              Shared reference records in this group drive downstream ERP workflows without changing the underlying access model.
            </Typography>
          </Stack>

          <Grid container spacing={2}>
            {group.items.map((definition) => {
              const Icon = definition.icon;

              return (
                <Grid item xs={12} md={6} xl={4} key={definition.key}>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2.5,
                      borderRadius: 4,
                      height: "100%",
                    }}
                  >
                    <Stack spacing={2}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="flex-start"
                      >
                        <Box
                          sx={{
                            width: 46,
                            height: 46,
                            display: "grid",
                            placeItems: "center",
                            borderRadius: 3,
                            bgcolor: "rgba(14, 32, 88, 0.05)",
                            color: "secondary.main",
                          }}
                        >
                          <Icon fontSize="small" />
                        </Box>
                        <Chip label={definition.pluralLabel} variant="outlined" size="small" />
                      </Stack>

                      <Stack spacing={0.75}>
                        <Typography variant="subtitle1">
                          {definition.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {definition.navDescription}
                        </Typography>
                      </Stack>

                      <Button
                        component={RouterLink}
                        to={`${page.basePath}/${definition.key}`}
                        variant="text"
                        endIcon={<ArrowOutwardRoundedIcon />}
                        sx={{ alignSelf: "flex-start", px: 0 }}
                      >
                        Open {definition.pluralLabel}
                      </Button>
                    </Stack>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        </Stack>
      </Paper>
    ))}
  </Stack>
);

export default MasterSetupLandingPage;
