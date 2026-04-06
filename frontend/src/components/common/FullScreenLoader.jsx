import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import { alpha } from "@mui/material/styles";
import { Box, CircularProgress, Stack, Typography, useTheme } from "@mui/material";

const FullScreenLoader = ({
  message = "Preparing your workspace...",
}) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        px: 3,
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 400,
          borderRadius: 6,
          p: { xs: 4, md: 4.5 },
          textAlign: "center",
          bgcolor: "background.paper",
          border: `1px solid ${alpha(theme.palette.secondary.main, 0.08)}`,
          boxShadow: "0 18px 36px -26px rgba(14, 32, 88, 0.32)",
        }}
      >
        <Stack spacing={2} alignItems="center">
          <Box
            sx={{
              width: 60,
              height: 60,
              display: "grid",
              placeItems: "center",
              borderRadius: 4,
              bgcolor: alpha(theme.palette.secondary.main, 0.06),
              color: "secondary.main",
            }}
          >
            <SchoolRoundedIcon />
          </Box>
          <CircularProgress size={36} />
          <Typography variant="h6">Vidhyadhristi ERP</Typography>
          <Typography variant="body2" color="text.secondary">
            {message}
          </Typography>
        </Stack>
      </Box>
    </Box>
  );
};

export default FullScreenLoader;
