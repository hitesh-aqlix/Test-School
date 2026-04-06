import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Box,
  Divider,
  Drawer,
  Stack,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";

import AppDialog from "../../components/dialogs/AppDialog";
import DashboardTopbar from "../../components/navigation/DashboardTopbar";
import SidebarNav from "../../components/navigation/SidebarNav";
import { logout } from "../../features/auth/authSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch } from "../../hooks/useRedux";
import {
  findModuleByPath,
  getDefaultRouteForRole,
  getNavigationSectionsByRole,
} from "../../constants/navigation/navigationConfig";

const drawerWidth = 320;

const DashboardLayout = () => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("lg"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAuth();

  const sections = getNavigationSectionsByRole(user);
  const activeModule = findModuleByPath(pathname);
  const searchableModules = sections.flatMap((section) => section.items);

  const handleLogout = async () => {
    await dispatch(logout());
    setLogoutDialogOpen(false);
    navigate("/login", { replace: true });
  };

  const handleQuickSearch = (value) => {
    const query = value.trim().toLowerCase();

    if (!query) {
      return;
    }

    const match = searchableModules.find(
      (module) =>
        module.navLabel.toLowerCase().includes(query) ||
        module.title.toLowerCase().includes(query) ||
        module.path.toLowerCase().includes(query),
    );

    if (match) {
      navigate(`/${match.path}`);
      setMobileOpen(false);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "background.default",
        backgroundImage: "linear-gradient(180deg, #f7f8fc 0%, #f3f6fb 100%)",
      }}
    >
      <AppBar
        position="fixed"
        elevation={0}
        color="inherit"
        sx={{
          borderBottom: `1px solid ${alpha(theme.palette.secondary.main, 0.08)}`,
          width: { lg: `calc(100% - ${drawerWidth}px)` },
          ml: { lg: `${drawerWidth}px` },
          bgcolor: alpha(theme.palette.background.paper, 0.9),
          backdropFilter: "blur(14px)",
        }}
      >
        <DashboardTopbar
          activeModule={activeModule}
          isDesktop={isDesktop}
          onMenuOpen={() => setMobileOpen(true)}
          onGoHome={() => navigate(getDefaultRouteForRole(user.role))}
          onQuickSearch={handleQuickSearch}
          user={user}
        />
      </AppBar>

      <Box
        component="nav"
        sx={{
          width: { lg: drawerWidth },
          flexShrink: { lg: 0 },
        }}
      >
        <Drawer
          variant={isDesktop ? "permanent" : "temporary"}
          open={isDesktop ? true : mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              borderRight: "none",
            },
          }}
        >
          <SidebarNav
            pathname={pathname}
            sections={sections}
            user={user}
            isDesktop={isDesktop}
            onNavigate={(desktop) => {
              if (!desktop) {
                setMobileOpen(false);
              }
            }}
            onLogout={() => setLogoutDialogOpen(true)}
          />
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { lg: `calc(100% - ${drawerWidth}px)` },
          px: { xs: 2, md: 3.5, xl: 4 },
          py: { xs: 2.5, md: 3.5 },
          mt: { xs: 10, md: 11 },
        }}
      >
        <Stack spacing={3}>
          <Divider sx={{ display: { xs: "block", lg: "none" }, opacity: 0 }} />
          <Box sx={{ width: "100%", maxWidth: 1480, mx: "auto" }}>
            <Outlet />
          </Box>
        </Stack>
      </Box>

      <AppDialog
        open={logoutDialogOpen}
        title="Sign out of Vidhyadhristi ERP?"
        description="Your refresh session will be revoked and you will be returned to the secure login screen."
        confirmText="Sign out"
        confirmColor="warning"
        onClose={() => setLogoutDialogOpen(false)}
        onConfirm={handleLogout}
      />
    </Box>
  );
};

export default DashboardLayout;
