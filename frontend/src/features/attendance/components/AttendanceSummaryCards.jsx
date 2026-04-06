import {
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

const AttendanceSummaryCards = ({ cards = [] }) => (
  <Grid container spacing={2}>
    {cards.map((card) => (
      <Grid item xs={12} sm={6} xl={3} key={card.title}>
        <Paper sx={{ p: 2.5, borderRadius: 4, height: "100%" }}>
          <Stack spacing={0.75}>
            <Typography variant="overline" color="text.secondary">
              {card.title}
            </Typography>
            <Typography variant="h4">{card.value}</Typography>
            <Typography variant="body2" color="text.secondary">
              {card.context}
            </Typography>
          </Stack>
        </Paper>
      </Grid>
    ))}
  </Grid>
);

export default AttendanceSummaryCards;
