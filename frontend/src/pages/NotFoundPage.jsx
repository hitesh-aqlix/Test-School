import { Link as RouterLink } from "react-router-dom";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import { Box, Button, Container, Paper, Stack, Typography } from "@mui/material";

const NotFoundPage = () => (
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
            bgcolor: "rgba(14, 32, 88, 0.08)",
            color: "secondary.main",
          }}
        >
          <SearchRoundedIcon />
        </Box>
        <Typography variant="h4">Page not found</Typography>
        <Typography variant="body1" color="text.secondary">
          The page you requested does not exist in this workspace.
        </Typography>
        <Button component={RouterLink} to="/login" variant="contained">
          Go to sign in
        </Button>
      </Stack>
    </Paper>
  </Container>
);

export default NotFoundPage;
