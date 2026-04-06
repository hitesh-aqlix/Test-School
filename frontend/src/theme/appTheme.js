import { alpha, createTheme } from "@mui/material/styles";

const brand = {
  orange: "#ff8c1a",
  orangeDark: "#db6f00",
  orangeLight: "#ffd8ad",
  navy: "#0e2058",
  navySoft: "#1c3276",
  slate: "#66758f",
  ink: "#172447",
  mist: "#f4f6fa",
  surface: "#f7f8fc",
  surfaceAlt: "#eef2f8",
  border: "#dbe2ee",
  white: "#ffffff",
};

const appTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: brand.orange,
      light: "#ffab4d",
      dark: brand.orangeDark,
      contrastText: brand.white,
    },
    secondary: {
      main: brand.navy,
      light: brand.navySoft,
      dark: "#081339",
      contrastText: brand.white,
    },
    success: {
      main: "#2f9e6d",
      light: "#d8f3e5",
      dark: "#1d6f4a",
    },
    warning: {
      main: "#f59e0b",
      light: "#fff3d9",
      dark: "#c66b00",
    },
    error: {
      main: "#d64545",
      light: "#fde4e4",
      dark: "#a72a2a",
    },
    info: {
      main: "#4b74d9",
      light: "#e5edff",
      dark: "#2746a2",
    },
    background: {
      default: brand.mist,
      paper: brand.white,
    },
    text: {
      primary: brand.ink,
      secondary: brand.slate,
    },
    divider: alpha(brand.navy, 0.1),
  },
  shape: {
    borderRadius: 2,
  },
  typography: {
    fontFamily: '"Public Sans", "Segoe UI", sans-serif',
    h1: {
      fontSize: "3rem",
      lineHeight: 1.06,
      fontWeight: 700,
      letterSpacing: "-0.04em",
    },
    h2: {
      fontSize: "2.35rem",
      lineHeight: 1.08,
      fontWeight: 700,
      letterSpacing: "-0.035em",
    },
    h3: {
      fontSize: "1.95rem",
      lineHeight: 1.1,
      fontWeight: 700,
      letterSpacing: "-0.03em",
    },
    h4: {
      fontSize: "1.55rem",
      lineHeight: 1.15,
      fontWeight: 700,
      letterSpacing: "-0.025em",
    },
    h5: {
      fontSize: "1.18rem",
      lineHeight: 1.2,
      fontWeight: 700,
    },
    h6: {
      fontSize: "1rem",
      lineHeight: 1.25,
      fontWeight: 700,
    },
    subtitle1: {
      fontSize: "0.97rem",
      lineHeight: 1.45,
      fontWeight: 600,
    },
    subtitle2: {
      fontSize: "0.88rem",
      lineHeight: 1.4,
      fontWeight: 600,
    },
    body1: {
      fontSize: "0.95rem",
      lineHeight: 1.65,
    },
    body2: {
      fontSize: "0.86rem",
      lineHeight: 1.6,
    },
    overline: {
      fontSize: "0.68rem",
      lineHeight: 1.3,
      letterSpacing: "0.12em",
      fontWeight: 700,
      textTransform: "uppercase",
    },
    button: {
      textTransform: "none",
      fontWeight: 700,
      fontSize: "0.9rem",
      letterSpacing: "-0.01em",
    },
  },
  shadows: [
    "none",
    "0 1px 3px rgba(15, 23, 42, 0.06)",
    "0 6px 18px -14px rgba(14, 32, 88, 0.2)",
    "0 10px 24px -18px rgba(14, 32, 88, 0.22)",
    "0 14px 30px -22px rgba(14, 32, 88, 0.26)",
    "0 18px 36px -24px rgba(14, 32, 88, 0.28)",
    "0 22px 42px -26px rgba(14, 32, 88, 0.3)",
    ...Array(18).fill("0 22px 42px -26px rgba(14, 32, 88, 0.3)"),
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        "html, body, #root": {
          minHeight: "100%",
        },
        body: {
          backgroundColor: brand.mist,
          backgroundImage:
            "linear-gradient(180deg, #f7f8fc 0%, #f2f5fa 100%)",
          color: brand.ink,
        },
        "::selection": {
          backgroundColor: alpha(brand.orange, 0.18),
        },
        "*::-webkit-scrollbar": {
          width: 10,
          height: 10,
        },
        "*::-webkit-scrollbar-track": {
          backgroundColor: alpha(brand.navy, 0.04),
        },
        "*::-webkit-scrollbar-thumb": {
          backgroundColor: alpha(brand.navy, 0.18),
          borderRadius: 10,
          border: "2px solid transparent",
          backgroundClip: "padding-box",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          border: `1px solid ${alpha(brand.navy, 0.08)}`,
          boxShadow: "0 10px 24px -20px rgba(14, 32, 88, 0.24)",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: `1px solid ${alpha(brand.navy, 0.08)}`,
          boxShadow: "0 12px 26px -20px rgba(14, 32, 88, 0.24)",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: alpha(brand.white, 0.9),
          backdropFilter: "blur(14px)",
          boxShadow: "none",
          borderBottom: `1px solid ${alpha(brand.navy, 0.08)}`,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: "linear-gradient(180deg, #112a69 0%, #0e2058 62%, #0b1840 100%)",
          color: brand.white,
          borderRight: `1px solid ${alpha(brand.white, 0.08)}`,
          boxShadow: "18px 0 36px -28px rgba(14, 32, 88, 0.52)",
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 9,
          paddingInline: 16,
          minHeight: 40,
        },
        containedPrimary: {
          backgroundColor: brand.orange,
          boxShadow: "0 10px 20px -14px rgba(255, 140, 26, 0.5)",
          "&:hover": {
            backgroundColor: "#f57f00",
            boxShadow: "0 12px 24px -14px rgba(255, 140, 26, 0.58)",
          },
        },
        containedSecondary: {
          backgroundColor: brand.navy,
          boxShadow: "0 10px 20px -14px rgba(14, 32, 88, 0.4)",
          "&:hover": {
            backgroundColor: "#102663",
          },
        },
        outlined: {
          borderColor: alpha(brand.navy, 0.16),
          color: brand.ink,
          backgroundColor: brand.white,
          "&:hover": {
            borderColor: alpha(brand.navy, 0.28),
            backgroundColor: alpha(brand.navy, 0.02),
          },
        },
        text: {
          color: brand.ink,
          "&:hover": {
            backgroundColor: alpha(brand.navy, 0.04),
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          height: 28,
          fontWeight: 700,
          fontSize: "0.74rem",
          backgroundColor: alpha(brand.navy, 0.05),
          color: brand.ink,
        },
        filledPrimary: {
          backgroundColor: alpha(brand.orange, 0.14),
          color: brand.orangeDark,
        },
        outlinedPrimary: {
          borderColor: alpha(brand.orange, 0.28),
          color: brand.orangeDark,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          fontWeight: 700,
          borderRadius: 10,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
        size: "small",
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginLeft: 2,
          marginRight: 2,
          fontSize: "0.75rem",
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: brand.slate,
          fontWeight: 600,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 9,
          backgroundColor: brand.white,
          transition: "all 160ms ease",
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: alpha(brand.navy, 0.22),
          },
          "&.Mui-focused": {
            boxShadow: `0 0 0 3px ${alpha(brand.orange, 0.12)}`,
          },
        },
        input: {
          paddingTop: 12,
          paddingBottom: 12,
        },
        notchedOutline: {
          borderColor: alpha(brand.navy, 0.14),
        },
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: `1px solid ${alpha(brand.navy, 0.08)}`,
          boxShadow: "0 10px 24px -20px rgba(14, 32, 88, 0.2)",
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontSize: "0.74rem",
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: brand.slate,
          borderBottom: `1px solid ${alpha(brand.navy, 0.08)}`,
          backgroundColor: brand.surfaceAlt,
          paddingTop: 14,
          paddingBottom: 14,
        },
        body: {
          borderBottom: `1px solid ${alpha(brand.navy, 0.05)}`,
          paddingTop: 14,
          paddingBottom: 14,
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          "&:nth-of-type(even) td": {
            backgroundColor: alpha(brand.navy, 0.008),
          },
          "&:hover td": {
            backgroundColor: alpha(brand.navy, 0.025),
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 2,
          borderRadius: 2,
          backgroundColor: brand.orange,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 46,
          fontWeight: 600,
          fontSize: "0.88rem",
          color: brand.slate,
          "&.Mui-selected": {
            color: brand.ink,
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 14,
          boxShadow: "0 20px 50px -28px rgba(14, 32, 88, 0.36)",
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          paddingTop: 20,
          paddingBottom: 12,
          fontWeight: 700,
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          paddingTop: 8,
          paddingBottom: 8,
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: 18,
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          height: 6,
          borderRadius: 999,
          backgroundColor: alpha(brand.navy, 0.08),
        },
        bar: {
          borderRadius: 999,
          backgroundColor: brand.orange,
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          minHeight: 44,
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
          border: `1px solid ${alpha(brand.navy, 0.08)}`,
          boxShadow: "0 16px 36px -24px rgba(14, 32, 88, 0.28)",
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          minHeight: 40,
          fontSize: "0.9rem",
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 10,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: alpha(brand.navy, 0.08),
        },
      },
    },
  },
});

export default appTheme;
