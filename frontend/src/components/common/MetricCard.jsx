import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import { alpha } from "@mui/material/styles";
import { Box, Card, CardContent, Chip, Stack, Typography } from "@mui/material";

const resolveMetricIcon = (title = "") => {
  const value = title.toLowerCase();

  if (value.includes("student")) {
    return SchoolRoundedIcon;
  }

  if (value.includes("staff")) {
    return BadgeRoundedIcon;
  }

  if (value.includes("fee")) {
    return PaymentsRoundedIcon;
  }

  if (value.includes("attendance")) {
    return EventAvailableRoundedIcon;
  }

  if (value.includes("class")) {
    return AutoStoriesRoundedIcon;
  }

  return InsightsRoundedIcon;
};

const MetricCard = ({ title, value, context }) => {
  const Icon = resolveMetricIcon(title);

  return (
    <Card
      sx={{
        height: "100%",
        position: "relative",
        borderTop: "3px solid",
        borderTopColor: "primary.main",
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack spacing={2.25}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
            <Box
              sx={{
                width: 46,
                height: 46,
                display: "grid",
                placeItems: "center",
                borderRadius: 4,
                bgcolor: (theme) => alpha(theme.palette.secondary.main, 0.06),
                color: "secondary.main",
              }}
            >
              <Icon />
            </Box>
            <Chip label="Live" size="small" variant="outlined" />
          </Stack>

          <Stack spacing={0.5}>
            <Typography variant="overline" color="text.secondary">
              {title}
            </Typography>
            <Typography variant="h3" sx={{ fontSize: { xs: "1.8rem", md: "2rem" } }}>
              {value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {context}
            </Typography>
          </Stack>

          <Box
            sx={{
              height: 6,
              bgcolor: (theme) => alpha(theme.palette.secondary.main, 0.08),
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                width: "68%",
                height: "100%",
                bgcolor: "primary.main",
              }}
            />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default MetricCard;
