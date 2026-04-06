export const defaultTransportCatalogFilters = {
  search: "",
  status: "active",
};

export const defaultTransportLocationFilters = {
  ...defaultTransportCatalogFilters,
  city: "",
};

export const defaultTransportVehicleFilters = {
  ...defaultTransportCatalogFilters,
  vehicleType: "",
};

export const defaultTransportDriverFilters = {
  ...defaultTransportCatalogFilters,
};

export const defaultTransportRouteFilters = {
  search: "",
  status: "active",
  academicYear: "",
};

export const defaultTransportAssignmentFilters = {
  search: "",
  status: "active",
  routeId: "",
  className: "",
  section: "",
  academicYear: "",
};

export const createPaginationState = () => ({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
});

export const createCollectionState = (filters) => ({
  list: [],
  selectedRecord: null,
  listStatus: "idle",
  detailStatus: "idle",
  mutationStatus: "idle",
  error: null,
  filters,
  pagination: createPaginationState(),
});

export const transportStatusOptions = [
  { value: "", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const transportAssignmentStatusOptions = [
  { value: "", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "completed", label: "Completed" },
];

export const vehicleTypeOptions = [
  { value: "", label: "All types" },
  { value: "bus", label: "Bus" },
  { value: "mini-bus", label: "Mini Bus" },
  { value: "van", label: "Van" },
  { value: "auto", label: "Auto" },
  { value: "cab", label: "Cab" },
  { value: "other", label: "Other" },
];

export const transportBillingCycleOptions = [
  { value: "one-time", label: "One Time" },
  { value: "monthly", label: "Monthly" },
  { value: "term", label: "Term" },
  { value: "annual", label: "Annual" },
];

export const formatCurrency = (value, fallback = "INR 0") => {
  const amount = Number(value ?? 0);

  if (Number.isNaN(amount)) {
    return fallback;
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

export const createEmptyRouteStop = () => ({
  locationId: "",
  locationName: "",
  pickupPoint: "",
  landmark: "",
  pickupTime: "",
  dropTime: "",
  stopFeeAmount: "",
  order: "",
  notes: "",
});

export const mapRouteStopsForForm = (stops = []) =>
  stops.length > 0
    ? stops.map((stop) => ({
        locationId: stop.locationId ?? "",
        locationName: stop.locationName ?? "",
        pickupPoint: stop.pickupPoint ?? "",
        landmark: stop.landmark ?? "",
        pickupTime: stop.pickupTime ?? "",
        dropTime: stop.dropTime ?? "",
        stopFeeAmount: stop.stopFeeAmount ?? "",
        order: stop.order ?? "",
        notes: stop.notes ?? "",
      }))
    : [createEmptyRouteStop()];
