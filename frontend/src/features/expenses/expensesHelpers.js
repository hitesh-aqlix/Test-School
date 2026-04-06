export const defaultExpenseCategoryFilters = {
  search: "",
  status: "active",
};

export const defaultExpensePartyFilters = {
  search: "",
  status: "active",
  partyType: "",
};

export const defaultExpenseEntryFilters = {
  search: "",
  status: "",
  paymentStatus: "",
  categoryId: "",
  partyId: "",
  paymentModeName: "",
  startDate: "",
  endDate: "",
};

export const defaultCashbookFilters = {
  search: "",
  status: "active",
  categoryId: "",
  partyId: "",
  paymentModeName: "",
  startDate: "",
  endDate: "",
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

export const expenseStatusOptions = [
  { value: "", label: "All statuses" },
  { value: "draft", label: "Draft" },
  { value: "posted", label: "Posted" },
  { value: "cancelled", label: "Cancelled" },
];

export const expensePaymentStatusOptions = [
  { value: "", label: "All payment states" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "reversed", label: "Reversed" },
];

export const expenseCategoryStatusOptions = [
  { value: "", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const partyTypeOptions = [
  { value: "", label: "All party types" },
  { value: "vendor", label: "Vendor" },
  { value: "service-provider", label: "Service Provider" },
  { value: "staff", label: "Staff" },
  { value: "contractor", label: "Contractor" },
  { value: "other", label: "Other" },
];

export const cashbookStatusOptions = [
  { value: "", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "void", label: "Void" },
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

export const buildPartySummary = (record) =>
  [
    record.contactPerson,
    record.phoneNumber,
    record.partyType,
  ]
    .filter(Boolean)
    .join(" | ") || "No finance contact metadata added yet.";
