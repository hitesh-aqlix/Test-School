import { Fragment } from "react";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import {
  Button,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import FormTextField from "../../../components/forms/FormTextField";
import { createEmptyRouteStop } from "../transportHelpers";

const TransportRouteStopsEditor = ({
  stops,
  onChange,
  locationOptions = [],
}) => {
  const updateStop = (index, key, value) => {
    const nextStops = stops.map((stop, stopIndex) =>
      stopIndex === index
        ? {
            ...stop,
            [key]: value,
          }
        : stop,
    );

    onChange(nextStops);
  };

  const addStop = () => {
    onChange([
      ...stops,
      {
        ...createEmptyRouteStop(),
        order: stops.length + 1,
      },
    ]);
  };

  const removeStop = (index) => {
    onChange(stops.filter((_, stopIndex) => stopIndex !== index));
  };

  return (
    <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
      <Stack spacing={2.5}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          spacing={1.5}
          alignItems={{ xs: "flex-start", md: "center" }}
        >
          <Stack spacing={0.5}>
            <Typography variant="h6">Route stops</Typography>
            <Typography variant="body2" color="text.secondary">
              Define pickup points, time hints, and optional stop-wise fee overrides for the route.
            </Typography>
          </Stack>
          <Button variant="outlined" startIcon={<AddRoundedIcon />} onClick={addStop}>
            Add Stop
          </Button>
        </Stack>

        <Stack spacing={2}>
          {stops.map((stop, index) => (
            <Fragment key={`${stop.locationName}-${index}`}>
              {index > 0 ? <Divider /> : null}
              <Stack spacing={1.5}>
                <Stack
                  direction={{ xs: "column", md: "row" }}
                  justifyContent="space-between"
                  spacing={1}
                  alignItems={{ xs: "flex-start", md: "center" }}
                >
                  <Typography variant="subtitle2">Stop {index + 1}</Typography>
                  {stops.length > 1 ? (
                    <IconButton color="error" onClick={() => removeStop(index)}>
                      <DeleteOutlineRoundedIcon />
                    </IconButton>
                  ) : null}
                </Stack>

                <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                  <FormTextField
                    select
                    label="Location"
                    value={stop.locationId}
                    onChange={(event) => updateStop(index, "locationId", event.target.value)}
                  >
                    <MenuItem value="">Custom location</MenuItem>
                    {locationOptions.map((location) => (
                      <MenuItem key={location.id} value={location.id}>
                        {location.locationName}
                        {location.pickupPoint ? ` | ${location.pickupPoint}` : ""}
                      </MenuItem>
                    ))}
                  </FormTextField>
                  <FormTextField
                    label="Location Name"
                    value={stop.locationName}
                    onChange={(event) => updateStop(index, "locationName", event.target.value)}
                  />
                  <FormTextField
                    label="Pickup Point"
                    value={stop.pickupPoint}
                    onChange={(event) => updateStop(index, "pickupPoint", event.target.value)}
                  />
                </Stack>

                <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                  <FormTextField
                    label="Pickup Time"
                    value={stop.pickupTime}
                    onChange={(event) => updateStop(index, "pickupTime", event.target.value)}
                    placeholder="07:35 AM"
                  />
                  <FormTextField
                    label="Drop Time"
                    value={stop.dropTime}
                    onChange={(event) => updateStop(index, "dropTime", event.target.value)}
                    placeholder="02:45 PM"
                  />
                  <FormTextField
                    type="number"
                    label="Stop Fee"
                    value={stop.stopFeeAmount}
                    onChange={(event) =>
                      updateStop(index, "stopFeeAmount", event.target.value)
                    }
                  />
                  <FormTextField
                    type="number"
                    label="Order"
                    value={stop.order}
                    onChange={(event) => updateStop(index, "order", event.target.value)}
                  />
                </Stack>

                <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                  <FormTextField
                    label="Landmark"
                    value={stop.landmark}
                    onChange={(event) => updateStop(index, "landmark", event.target.value)}
                  />
                  <FormTextField
                    label="Notes"
                    value={stop.notes}
                    onChange={(event) => updateStop(index, "notes", event.target.value)}
                  />
                </Stack>
              </Stack>
            </Fragment>
          ))}
        </Stack>
      </Stack>
    </Paper>
  );
};

export default TransportRouteStopsEditor;
