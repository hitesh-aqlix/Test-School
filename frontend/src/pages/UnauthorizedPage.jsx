import { Link as RouterLink } from "react-router-dom";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import { Box, Button, Container, Paper, Stack, Typography } from "@mui/material";

import { getDefaultRouteForRole } from "../constants/navigation/navigationConfig";
import useAuth from "../hooks/useAuth";

const UnauthorizedPage = () => {
  const { user } = useAuth();

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper sx={{ p: { xs: 3, md: 4.5 }, borderRadius: 6, textAlign: "center" }}>
        <Stack spacing={2}>
          <Box
            sx={{
              width: 64,
              height: 64,
              display: "grid",
              placeItems: "center",
              borderRadius: 4,
              mx: "auto",
              bgcolor: "rgba(255, 140, 26, 0.12)",
              color: "primary.main",
            }}
          >
            <LockRoundedIcon />
          </Box>
          <Typography variant="h4">Access restricted</Typography>
          <Typography variant="body1" color="text.secondary">
            Your current role does not have permission to open this module.
          </Typography>
          <Button
            component={RouterLink}
            to={user ? getDefaultRouteForRole(user.role) : "/login"}
            variant="contained"
          >
            Return to a valid workspace
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
};

export default UnauthorizedPage;
