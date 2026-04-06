import { useState, useEffect } from "react";
import { Link as RouterLink } from "react-router-dom";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import ExpandLessRoundedIcon from "@mui/icons-material/ExpandLessRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { alpha } from "@mui/material/styles";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Collapse,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";

import { isModuleActive } from "../../constants/navigation/navigationConfig";
import { titleCase } from "../../utils/formatting";

const SidebarNav = ({
  pathname,
  sections,
  user,
  isDesktop,
  onNavigate,
  onLogout,
}) => {
  const theme = useTheme();
  const [expandedCategories, setExpandedCategories] = useState(() => {
    // Auto-expand categories that contain active items
    const expanded = {};
    sections.forEach((section) => {
      const hasActiveItem = section.items.some((item) => isModuleActive(pathname, item));
      if (hasActiveItem) {
        expanded[section.key] = true;
      }
    });
    return expanded;
  });

  const handleCategoryToggle = (categoryKey) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryKey]: !prev[categoryKey],
    }));
  };

  // Auto-expand categories containing active items
  useEffect(() => {
    const newExpanded = { ...expandedCategories };
    let hasChanges = false;

    sections.forEach((section) => {
      const hasActiveItem = section.items.some((item) => isModuleActive(pathname, item));
      if (hasActiveItem && !newExpanded[section.key]) {
        newExpanded[section.key] = true;
        hasChanges = true;
      }
    });

    if (hasChanges) {
      setExpandedCategories(newExpanded);
    }
  }, [pathname, sections, expandedCategories]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        px: 2,
        py: 2.5,
        gap: 2,
      }}
    >
      <Stack
        spacing={2}
        sx={{
          pb: 2,
          borderBottom: `1px solid ${alpha(theme.palette.common.white, 0.1)}`,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 44,
              height: 44,
              display: "grid",
              placeItems: "center",
              borderRadius: 4,
              bgcolor: theme.palette.primary.main,
              color: "common.white",
              fontWeight: 800,
              letterSpacing: "0.04em",
            }}
          >
            VD
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="overline" sx={{ color: alpha("#ffffff", 0.64) }}>
              Vidhyadhristi ERP
            </Typography>
            <Typography variant="subtitle1" sx={{ color: "common.white" }}>
              School operations suite
            </Typography>
          </Box>
        </Stack>

        <Chip
          label={`${titleCase(user.role)} workspace`}
          size="small"
          sx={{
            alignSelf: "flex-start",
            bgcolor: alpha(theme.palette.common.white, 0.06),
            color: "common.white",
            border: `1px solid ${alpha(theme.palette.common.white, 0.12)}`,
          }}
        />
      </Stack>

      <List sx={{ flexGrow: 1, py: 0 }}>
        {sections.map((section) => {
          const isExpanded = expandedCategories[section.key] || false;
          const hasActiveItem = section.items.some((item) => isModuleActive(pathname, item));

          return (
            <Box key={section.key} sx={{ mb: 1 }}>
              <ListItemButton
                onClick={() => handleCategoryToggle(section.key)}
                sx={{
                  px: 1.25,
                  py: 1.25,
                  color: alpha(theme.palette.common.white, hasActiveItem ? 0.9 : 0.72),
                  borderRadius: 1,
                  "&:hover": {
                    bgcolor: alpha(theme.palette.common.white, 0.05),
                  },
                  ...(hasActiveItem && {
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    borderLeft: `3px solid ${theme.palette.primary.main}`,
                  }),
                }}
              >
                <ListItemText
                  primary={section.title}
                  primaryTypographyProps={{
                    fontWeight: hasActiveItem ? 700 : 600,
                    fontSize: "0.875rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                />
                {isExpanded ? (
                  <ExpandLessRoundedIcon
                    sx={{
                      fontSize: 20,
                      color: alpha(theme.palette.common.white, 0.6),
                      ml: 1,
                    }}
                  />
                ) : (
                  <ExpandMoreRoundedIcon
                    sx={{
                      fontSize: 20,
                      color: alpha(theme.palette.common.white, 0.6),
                      ml: 1,
                    }}
                  />
                )}
              </ListItemButton>

              <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const to = `/${item.path}`;
                    const selected = isModuleActive(pathname, item);

                    return (
                      <ListItemButton
                        key={item.key}
                        component={RouterLink}
                        to={to}
                        selected={selected}
                        onClick={() => onNavigate(isDesktop)}
                        sx={{
                          position: "relative",
                          mb: 0.25,
                          px: 3,
                          py: 0.75,
                          color: alpha(theme.palette.common.white, selected ? 1 : 0.7),
                          borderLeft: `2px solid ${alpha(theme.palette.common.white, selected ? 0.3 : 0.1)}`,
                          "&:hover": {
                            bgcolor: alpha(theme.palette.common.white, 0.03),
                            borderLeftColor: alpha(theme.palette.common.white, 0.2),
                          },
                          "&.Mui-selected": {
                            bgcolor: alpha(theme.palette.primary.main, 0.08),
                            borderLeftColor: theme.palette.primary.main,
                            "&:hover": {
                              bgcolor: alpha(theme.palette.primary.main, 0.12),
                            },
                          },
                          "&::before": {
                            content: '""',
                            position: "absolute",
                            top: 0,
                            left: 20,
                            width: 1,
                            height: "100%",
                            bgcolor: alpha(theme.palette.common.white, 0.1),
                          },
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            minWidth: 32,
                            color: selected ? "primary.main" : alpha(theme.palette.common.white, 0.6),
                          }}
                        >
                          <Icon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText
                          primary={item.navLabel}
                          primaryTypographyProps={{
                            fontWeight: selected ? 600 : 500,
                            fontSize: "0.85rem",
                          }}
                        />
                        {selected ? (
                          <ArrowOutwardRoundedIcon
                            sx={{ fontSize: 14, color: "primary.main" }}
                          />
                        ) : null}
                      </ListItemButton>
                    );
                  })}
                </List>
              </Collapse>
            </Box>
          );
        })}
      </List>

      <Divider sx={{ borderColor: alpha(theme.palette.common.white, 0.1) }} />

      <Stack spacing={1.75} sx={{ pt: 0.5 }}>
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Avatar
            sx={{
              bgcolor: alpha(theme.palette.common.white, 0.08),
              color: "common.white",
              width: 40,
              height: 40,
            }}
          >
            {user.profile.firstName?.charAt(0)?.toUpperCase() ?? "U"}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle2" sx={{ color: "common.white" }}>
              {`${user.profile.firstName ?? ""} ${user.profile.lastName ?? ""}`.trim()}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: alpha(theme.palette.common.white, 0.62),
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {user.email}
            </Typography>
          </Box>
        </Stack>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<LogoutRoundedIcon />}
          onClick={onLogout}
          sx={{
            color: "common.white",
            borderColor: alpha(theme.palette.common.white, 0.14),
            bgcolor: alpha(theme.palette.common.white, 0.03),
            "&:hover": {
              borderColor: alpha(theme.palette.common.white, 0.2),
              bgcolor: alpha(theme.palette.common.white, 0.07),
            },
          }}
        >
          Sign out
        </Button>
      </Stack>
    </Box>
  );
};

export default SidebarNav;
