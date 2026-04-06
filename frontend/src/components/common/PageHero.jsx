import NorthEastRoundedIcon from "@mui/icons-material/NorthEastRounded";
import { alpha } from "@mui/material/styles";
import { Box, Chip, Paper, Stack, Typography, useTheme } from "@mui/material";

const PageHero = ({ eyebrow, title, subtitle, chipLabel }) => {
  const theme = useTheme();
return (<></>);
  return (
    <Paper
      sx={{
        position: "relative",
        overflow: "hidden",
        p: { xs: 3, md: 4 },
        borderRadius: 6,
        background: "linear-gradient(180deg, #122a67 0%, #0e2058 100%)",
        color: "common.white",
        boxShadow: "0 18px 36px -24px rgba(14, 32, 88, 0.5)",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          width: 4,
          height: "100%",
          backgroundColor: theme.palette.primary.main,
        },
        "&::after": {
          content: '""',
          position: "absolute",
          inset: 0,
          background: `linear-gradient(90deg, transparent 0%, ${alpha(
            theme.palette.common.white,
            0.04,
          )} 100%)`,
          pointerEvents: "none",
        },
      }}
    >
      <Stack spacing={2} sx={{ position: "relative" }}>
        {eyebrow ? (
          <Typography variant="overline" sx={{ color: alpha("#ffffff", 0.72) }}>
            {eyebrow}
          </Typography>
        ) : null}

        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", lg: "flex-start" }}
        >
          <Box sx={{ maxWidth: 820 }}>
            <Typography variant="h4" sx={{ maxWidth: 720 }}>
              {title}
            </Typography>
            <Typography
              variant="body1"
              sx={{ maxWidth: 760, color: alpha("#ffffff", 0.8), mt: 1 }}
            >
              {subtitle}
            </Typography>
          </Box>

          {chipLabel ? (
            <Chip
              icon={<NorthEastRoundedIcon sx={{ color: "inherit !important" }} />}
              label={chipLabel}
              sx={{
                alignSelf: { xs: "flex-start", lg: "flex-start" },
                bgcolor: alpha(theme.palette.common.white, 0.06),
                color: "common.white",
                border: `1px solid ${alpha(theme.palette.common.white, 0.12)}`,
              }}
            />
          ) : null}
        </Stack>
      </Stack>
    </Paper>
  );
};

export default PageHero;
