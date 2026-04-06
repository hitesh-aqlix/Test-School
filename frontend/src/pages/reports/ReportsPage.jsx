import React from "react";
import { useNavigate } from "react-router-dom";
import { Container, Box, Stack, Typography, Grid, Card, CardContent, CardActionArea } from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import GroupIcon from "@mui/icons-material/Group";
import AddTaskIcon from "@mui/icons-material/AddTask";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import SchoolIcon from "@mui/icons-material/School";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";

const reportCards = [
  {
    id: "students",
    title: "Student Summary",
    description: "View complete student information and details",
    icon: PeopleIcon,
    color: "#1976d2",
    path: "/reports/students",
  },
  {
    id: "staff",
    title: "Staff Summary",
    description: "Track staff records and assignments",
    icon: GroupIcon,
    color: "#388e3c",
    path: "/reports/staff",
  },
  {
    id: "attendance",
    title: "Attendance Summary",
    description: "Monitor attendance patterns and statistics",
    icon: AddTaskIcon,
    color: "#f57c00",
    path: "/reports/attendance",
  },
  {
    id: "fees",
    title: "Fee Summary",
    description: "Analyze fee collections and payments",
    icon: AttachMoneyIcon,
    color: "#d32f2f",
    path: "/reports/fees",
  },
  {
    id: "exams",
    title: "Exam Summary",
    description: "Review exam results and performance metrics",
    icon: SchoolIcon,
    color: "#7b1fa2",
    path: "/reports/exams",
  },
  {
    id: "transport",
    title: "Transport Summary",
    description: "Manage transport routes and assignments",
    icon: DirectionsBusIcon,
    color: "#0097a7",
    path: "/reports/transport",
  },
];

export const ReportsPage = () => {
  const navigate = useNavigate();

  const handleReportClick = (path) => {
    navigate(path);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack spacing={4}>
        {/* Header */}
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 2 }}>
            Reports Dashboard
          </Typography>
          <Typography variant="body1" color="textSecondary" sx={{ maxWidth: "600px" }}>
            Access comprehensive reports across all school operations. Filter, analyze, and export
            data for better decision making.
          </Typography>
        </Box>

        {/* Report Cards Grid */}
        <Grid container spacing={3}>
          {reportCards.map((report) => {
            const Icon = report.icon;
            return (
              <Grid item xs={12} sm={6} md={4} key={report.id}>
                <Card
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      boxShadow: 4,
                      transform: "translateY(-4px)",
                    },
                  }}
                >
                  <CardActionArea
                    onClick={() => handleReportClick(report.path)}
                    sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}
                  >
                    <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 60,
                          height: 60,
                          borderRadius: "50%",
                          backgroundColor: report.color,
                          mb: 2,
                        }}
                      >
                        <Icon sx={{ color: "white", fontSize: 32 }} />
                      </Box>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                        {report.title}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {report.description}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        {/* Footer Info */}
        <Box
          sx={{
            p: 3,
            backgroundColor: "#f5f5f5",
            borderRadius: 1,
            mt: 3,
          }}
        >
          <Typography variant="body2" color="textSecondary">
            <strong>Note:</strong> All reports support filtering by date range, class/section,
            and other relevant criteria. Data can be exported in CSV format for further analysis.
          </Typography>
        </Box>
      </Stack>
    </Container>
  );
};

export default ReportsPage;
