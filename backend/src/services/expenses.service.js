import mongoose from "mongoose";

import { PERMISSIONS } from "../constants/permissions.js";
import { ROLES } from "../constants/roles.js";
import {
  CASHBOOK_STATUS_VALUES,
  EXPENSE_CATEGORY_STATUS_VALUES,
  EXPENSE_PAYMENT_STATUS_VALUES,
  EXPENSE_STATUS_VALUES,
  PARTY_STATUS_VALUES,
  PARTY_TYPE_VALUES,
} from "../constants/expenses.js";
import CashbookEntry from "../models/CashbookEntry.js";
import ExpenseCategory from "../models/ExpenseCategory.js";
import ExpenseEntry from "../models/ExpenseEntry.js";
import ExpenseParty from "../models/ExpenseParty.js";
import ApiError from "../utils/apiError.js";
import {
  serializeCashbookEntry,
  serializeExpenseCategory,
  serializeExpenseEntry,
  serializeExpenseParty,
} from "../utils/expenseSerializer.js";

const MAX_PAGE_SIZE = 50;

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeString = (value, { fallback = "" } = {}) =>
  typeof value === "string" ? value.trim() : fallback;

const normalizeDate = (value) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const normalizeNumber = (value, fallback = 0) => {
  if (value === "" || value === null || value === undefined) {
    return fallback;
  }

  const numericValue = Number(value);
  return Number.isNaN(numericValue) ? fallback : numericValue;
};

const parseListOptions = (query = {}) => {
  const page = Math.max(Number(query.page ?? 1) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit ?? 10) || 10, 1),
    MAX_PAGE_SIZE,
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const buildPaginatedResponse = ({
  records,
  total,
  page,
  limit,
  filters,
  serializer,
}) => ({
  records: records.map(serializer),
  meta: {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
    filters,
  },
});

const findCategoryOrThrow = async ({ categoryId, schoolId }) => {
  const record = await ExpenseCategory.findOne({
    _id: categoryId,
    schoolId,
  }).lean();

  if (!record) {
    throw new ApiError(404, "Expense category not found.");
  }

  return record;
};

const findPartyOrThrow = async ({ partyId, schoolId }) => {
  const record = await ExpenseParty.findOne({
    _id: partyId,
    schoolId,
  }).lean();

  if (!record) {
    throw new ApiError(404, "Expense party not found.");
  }

  return record;
};

const findExpenseOrThrow = async ({ expenseId, schoolId }) => {
  const record = await ExpenseEntry.findOne({
    _id: expenseId,
    schoolId,
  }).lean();

  if (!record) {
    throw new ApiError(404, "Expense entry not found.");
  }

  return record;
};

const resolveCategoryContext = async ({ categoryId, schoolId }) => {
  if (!mongoose.Types.ObjectId.isValid(categoryId)) {
    throw new ApiError(422, "A valid expense category is required.");
  }

  const category = await findCategoryOrThrow({
    categoryId,
    schoolId,
  });

  return {
    categoryId: category._id,
    categorySnapshot: {
      categoryName: normalizeString(category.categoryName),
      categoryCode: normalizeString(category.categoryCode),
    },
  };
};

const resolvePartyContext = async ({ partyId, schoolId }) => {
  if (!mongoose.Types.ObjectId.isValid(partyId)) {
    throw new ApiError(422, "A valid expense party is required.");
  }

  const party = await findPartyOrThrow({
    partyId,
    schoolId,
  });

  return {
    partyId: party._id,
    partySnapshot: {
      partyName: normalizeString(party.partyName),
      partyCode: normalizeString(party.partyCode),
      partyType: normalizeString(party.partyType),
      contactPerson: normalizeString(party.contactPerson),
    },
  };
};

const buildCategoryPayload = ({ input, schoolId }) => ({
  schoolId,
  categoryName: normalizeString(input.categoryName),
  categoryCode: normalizeString(input.categoryCode),
  description: normalizeString(input.description),
  status: EXPENSE_CATEGORY_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active",
});

const buildPartyPayload = ({ input, schoolId }) => ({
  schoolId,
  partyName: normalizeString(input.partyName),
  partyCode: normalizeString(input.partyCode),
  partyType: PARTY_TYPE_VALUES.includes(input.partyType)
    ? input.partyType
    : "vendor",
  contactPerson: normalizeString(input.contactPerson),
  phoneNumber: normalizeString(input.phoneNumber),
  alternatePhoneNumber: normalizeString(input.alternatePhoneNumber),
  email: normalizeString(input.email).toLowerCase(),
  taxIdentifier: normalizeString(input.taxIdentifier),
  address: normalizeString(input.address),
  city: normalizeString(input.city),
  state: normalizeString(input.state),
  country: normalizeString(input.country),
  pincode: normalizeString(input.pincode),
  bankMetadata: {
    bankName: normalizeString(input.bankMetadata?.bankName),
    accountHolderName: normalizeString(input.bankMetadata?.accountHolderName),
    accountNumberMasked: normalizeString(input.bankMetadata?.accountNumberMasked),
    ifscCode: normalizeString(input.bankMetadata?.ifscCode),
    upiId: normalizeString(input.bankMetadata?.upiId),
  },
  notes: normalizeString(input.notes),
  status: PARTY_STATUS_VALUES.includes(input.status) ? input.status : "active",
});

const resolvePaymentStatus = (status) => {
  if (status === "posted") {
    return "paid";
  }

  if (status === "cancelled") {
    return "reversed";
  }

  return "pending";
};

const generateVoucherNumber = async (schoolId) => {
  const today = new Date();
  const dateStamp = `${today.getFullYear()}${`${today.getMonth() + 1}`.padStart(2, "0")}${`${today.getDate()}`.padStart(2, "0")}`;
  const sequence = (await ExpenseEntry.countDocuments({ schoolId })) + 1;

  return `PV-${dateStamp}-${`${sequence}`.padStart(4, "0")}`;
};

const buildExpensePayload = async ({
  input,
  schoolId,
  currentRecord = null,
  userId,
}) => {
  const categoryId = normalizeString(
    input.categoryId ?? `${currentRecord?.categoryId ?? ""}`,
  );
  const partyId = normalizeString(
    input.partyId ?? `${currentRecord?.partyId ?? ""}`,
  );
  const categoryContext = await resolveCategoryContext({
    categoryId,
    schoolId,
  });
  const partyContext = await resolvePartyContext({
    partyId,
    schoolId,
  });
  const amount = Math.max(
    normalizeNumber(input.amount ?? currentRecord?.amount, 0),
    0,
  );
  const taxAmount = Math.max(
    normalizeNumber(input.taxAmount ?? currentRecord?.taxAmount, 0),
    0,
  );
  const deductionAmount = Math.max(
    normalizeNumber(input.deductionAmount ?? currentRecord?.deductionAmount, 0),
    0,
  );
  const totalAmount = Math.max(amount + taxAmount - deductionAmount, 0);
  const nextStatus = EXPENSE_STATUS_VALUES.includes(input.status)
    ? input.status
    : currentRecord?.status ?? "draft";
  const voucherDate =
    normalizeDate(input.voucherDate ?? currentRecord?.voucherDate) ??
    normalizeDate(input.expenseDate ?? currentRecord?.expenseDate) ??
    new Date();
  const expenseDate =
    normalizeDate(input.expenseDate ?? currentRecord?.expenseDate) ?? new Date();

  if (!normalizeString(input.expenseTitle ?? currentRecord?.expenseTitle)) {
    throw new ApiError(422, "Expense title is required.");
  }

  if (amount <= 0) {
    throw new ApiError(422, "Expense amount must be greater than zero.");
  }

  return {
    schoolId,
    voucherNumber:
      normalizeString(input.voucherNumber) ||
      currentRecord?.voucherNumber ||
      (await generateVoucherNumber(schoolId)),
    voucherDate,
    expenseDate,
    expenseTitle: normalizeString(input.expenseTitle ?? currentRecord?.expenseTitle),
    ...categoryContext,
    ...partyContext,
    amount,
    taxAmount,
    deductionAmount,
    totalAmount,
    paymentModeName: normalizeString(
      input.paymentModeName ?? currentRecord?.paymentModeName,
    ),
    paymentModeCode: normalizeString(
      input.paymentModeCode ?? currentRecord?.paymentModeCode,
    ),
    paymentReferenceNumber: normalizeString(
      input.paymentReferenceNumber ?? currentRecord?.paymentReferenceNumber,
    ),
    paymentStatus: resolvePaymentStatus(nextStatus),
    description: normalizeString(input.description ?? currentRecord?.description),
    status: nextStatus,
    approvedAt:
      nextStatus === "posted"
        ? currentRecord?.approvedAt ?? new Date()
        : null,
    approvedBy:
      nextStatus === "posted"
        ? currentRecord?.approvedBy ?? userId
        : null,
    cancelledAt:
      nextStatus === "cancelled"
        ? currentRecord?.cancelledAt ?? new Date()
        : null,
    cancelledBy:
      nextStatus === "cancelled"
        ? currentRecord?.cancelledBy ?? userId
        : null,
  };
};

const syncCashbookEntryForExpense = async ({ expense, userId }) => {
  if (!expense) {
    return null;
  }

  if (expense.status !== "posted") {
    const existingEntry = await CashbookEntry.findOne({
      schoolId: expense.schoolId,
      expenseId: expense._id,
    }).lean();

    if (!existingEntry) {
      return null;
    }

    const updatedEntry = await CashbookEntry.findOneAndUpdate(
      {
        schoolId: expense.schoolId,
        expenseId: expense._id,
      },
      {
        status: "void",
        updatedBy: userId,
        voidedAt: new Date(),
        voidedBy: userId,
      },
      {
        new: true,
        runValidators: true,
      },
    ).lean();

    return serializeCashbookEntry(updatedEntry);
  }

  const payload = {
    schoolId: expense.schoolId,
    transactionDate: expense.expenseDate,
    voucherNumber: expense.voucherNumber,
    voucherType: "payment",
    entryType: "debit",
    sourceType: "expense",
    sourceId: expense._id,
    expenseId: expense._id,
    categoryId: expense.categoryId,
    categorySnapshot: expense.categorySnapshot,
    partyId: expense.partyId,
    partySnapshot: expense.partySnapshot,
    paymentModeName: expense.paymentModeName,
    paymentModeCode: expense.paymentModeCode,
    paymentReferenceNumber: expense.paymentReferenceNumber,
    description: expense.description || expense.expenseTitle,
    debitAmount: expense.totalAmount,
    creditAmount: 0,
    amount: expense.totalAmount,
    status: "active",
    updatedBy: userId,
    voidedAt: null,
    voidedBy: null,
  };

  const existingEntry = await CashbookEntry.findOne({
    schoolId: expense.schoolId,
    expenseId: expense._id,
  }).lean();

  if (!existingEntry) {
    payload.createdBy = userId;
  }

  const record = await CashbookEntry.findOneAndUpdate(
    {
      schoolId: expense.schoolId,
      expenseId: expense._id,
    },
    payload,
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
      runValidators: true,
    },
  ).lean();

  return serializeCashbookEntry(record);
};

const buildCategoryQuery = ({ filters, schoolId }) => {
  const query = { schoolId };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { categoryName: regex },
      { categoryCode: regex },
      { description: regex },
    ];
  }

  if (EXPENSE_CATEGORY_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  return query;
};

const buildPartyQuery = ({ filters, schoolId }) => {
  const query = { schoolId };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { partyName: regex },
      { partyCode: regex },
      { contactPerson: regex },
      { phoneNumber: regex },
      { email: regex },
    ];
  }

  if (PARTY_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  if (PARTY_TYPE_VALUES.includes(filters.partyType)) {
    query.partyType = filters.partyType;
  }

  return query;
};

const buildExpenseQuery = ({ filters, schoolId }) => {
  const query = { schoolId };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { expenseTitle: regex },
      { voucherNumber: regex },
      { "categorySnapshot.categoryName": regex },
      { "partySnapshot.partyName": regex },
      { paymentReferenceNumber: regex },
    ];
  }

  if (EXPENSE_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  if (EXPENSE_PAYMENT_STATUS_VALUES.includes(filters.paymentStatus)) {
    query.paymentStatus = filters.paymentStatus;
  }

  if (filters.categoryId && mongoose.Types.ObjectId.isValid(filters.categoryId)) {
    query.categoryId = new mongoose.Types.ObjectId(filters.categoryId);
  }

  if (filters.partyId && mongoose.Types.ObjectId.isValid(filters.partyId)) {
    query.partyId = new mongoose.Types.ObjectId(filters.partyId);
  }

  if (filters.paymentModeName) {
    query.paymentModeName = filters.paymentModeName;
  }

  if (filters.startDate || filters.endDate) {
    query.expenseDate = {};

    if (filters.startDate) {
      query.expenseDate.$gte = normalizeDate(filters.startDate);
    }

    if (filters.endDate) {
      query.expenseDate.$lte = normalizeDate(filters.endDate);
    }
  }

  return query;
};

const buildCashbookQuery = ({ filters, schoolId }) => {
  const query = { schoolId };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { voucherNumber: regex },
      { "categorySnapshot.categoryName": regex },
      { "partySnapshot.partyName": regex },
      { paymentReferenceNumber: regex },
      { description: regex },
    ];
  }

  if (CASHBOOK_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  if (filters.categoryId && mongoose.Types.ObjectId.isValid(filters.categoryId)) {
    query.categoryId = new mongoose.Types.ObjectId(filters.categoryId);
  }

  if (filters.partyId && mongoose.Types.ObjectId.isValid(filters.partyId)) {
    query.partyId = new mongoose.Types.ObjectId(filters.partyId);
  }

  if (filters.paymentModeName) {
    query.paymentModeName = filters.paymentModeName;
  }

  if (filters.startDate || filters.endDate) {
    query.transactionDate = {};

    if (filters.startDate) {
      query.transactionDate.$gte = normalizeDate(filters.startDate);
    }

    if (filters.endDate) {
      query.transactionDate.$lte = normalizeDate(filters.endDate);
    }
  }

  return query;
};

export const listExpenseCategories = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildCategoryQuery({
    filters,
    schoolId: user.schoolId,
  });
  const [records, total] = await Promise.all([
    ExpenseCategory.find(listQuery)
      .sort({ categoryName: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ExpenseCategory.countDocuments(listQuery),
  ]);

  return buildPaginatedResponse({
    records,
    total,
    page,
    limit,
    filters,
    serializer: serializeExpenseCategory,
  });
};

export const getExpenseCategoryById = async ({ categoryId, user }) =>
  serializeExpenseCategory(
    await findCategoryOrThrow({
      categoryId,
      schoolId: user.schoolId,
    }),
  );

export const createExpenseCategory = async ({ input, user }) => {
  const payload = buildCategoryPayload({
    input,
    schoolId: user.schoolId,
  });

  if (!payload.categoryName) {
    throw new ApiError(422, "Category name is required.");
  }

  const duplicate = await ExpenseCategory.findOne({
    schoolId: user.schoolId,
    categoryName: payload.categoryName,
  }).lean();

  if (duplicate) {
    throw new ApiError(409, "An expense category with this name already exists.");
  }

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const created = await ExpenseCategory.create(payload);
  const record = await ExpenseCategory.findById(created._id).lean();
  return serializeExpenseCategory(record);
};

export const updateExpenseCategory = async ({ categoryId, input, user }) => {
  const currentRecord = await findCategoryOrThrow({
    categoryId,
    schoolId: user.schoolId,
  });
  const payload = buildCategoryPayload({
    input: {
      ...currentRecord,
      ...input,
    },
    schoolId: user.schoolId,
  });

  const duplicate = await ExpenseCategory.findOne({
    schoolId: user.schoolId,
    categoryName: payload.categoryName,
    _id: { $ne: categoryId },
  }).lean();

  if (duplicate) {
    throw new ApiError(409, "An expense category with this name already exists.");
  }

  payload.updatedBy = user.id;
  payload.deactivatedAt =
    payload.status === "inactive" ? currentRecord.deactivatedAt ?? new Date() : null;
  payload.deactivatedBy =
    payload.status === "inactive" ? currentRecord.deactivatedBy ?? user.id : null;

  const record = await ExpenseCategory.findOneAndUpdate(
    {
      _id: categoryId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  return serializeExpenseCategory(record);
};

export const updateExpenseCategoryStatus = async ({ categoryId, input, user }) => {
  const nextStatus = EXPENSE_CATEGORY_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active";
  const record = await ExpenseCategory.findOneAndUpdate(
    {
      _id: categoryId,
      schoolId: user.schoolId,
    },
    {
      status: nextStatus,
      updatedBy: user.id,
      deactivatedAt: nextStatus === "inactive" ? new Date() : null,
      deactivatedBy: nextStatus === "inactive" ? user.id : null,
    },
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  if (!record) {
    throw new ApiError(404, "Expense category not found.");
  }

  return serializeExpenseCategory(record);
};

export const deactivateExpenseCategory = async ({ categoryId, user }) =>
  updateExpenseCategoryStatus({
    categoryId,
    user,
    input: {
      status: "inactive",
    },
  });

export const listExpenseParties = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
    partyType: normalizeString(query.partyType),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildPartyQuery({
    filters,
    schoolId: user.schoolId,
  });
  const [records, total] = await Promise.all([
    ExpenseParty.find(listQuery)
      .sort({ partyName: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ExpenseParty.countDocuments(listQuery),
  ]);

  return buildPaginatedResponse({
    records,
    total,
    page,
    limit,
    filters,
    serializer: serializeExpenseParty,
  });
};

export const getExpensePartyById = async ({ partyId, user }) =>
  serializeExpenseParty(
    await findPartyOrThrow({
      partyId,
      schoolId: user.schoolId,
    }),
  );

export const createExpenseParty = async ({ input, user }) => {
  const payload = buildPartyPayload({
    input,
    schoolId: user.schoolId,
  });

  if (!payload.partyName) {
    throw new ApiError(422, "Party name is required.");
  }

  const duplicate = await ExpenseParty.findOne({
    schoolId: user.schoolId,
    partyName: payload.partyName,
  }).lean();

  if (duplicate) {
    throw new ApiError(409, "An expense party with this name already exists.");
  }

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const created = await ExpenseParty.create(payload);
  const record = await ExpenseParty.findById(created._id).lean();
  return serializeExpenseParty(record);
};

export const updateExpenseParty = async ({ partyId, input, user }) => {
  const currentRecord = await findPartyOrThrow({
    partyId,
    schoolId: user.schoolId,
  });
  const payload = buildPartyPayload({
    input: {
      ...currentRecord,
      ...input,
    },
    schoolId: user.schoolId,
  });

  const duplicate = await ExpenseParty.findOne({
    schoolId: user.schoolId,
    partyName: payload.partyName,
    _id: { $ne: partyId },
  }).lean();

  if (duplicate) {
    throw new ApiError(409, "An expense party with this name already exists.");
  }

  payload.updatedBy = user.id;
  payload.deactivatedAt =
    payload.status === "inactive" ? currentRecord.deactivatedAt ?? new Date() : null;
  payload.deactivatedBy =
    payload.status === "inactive" ? currentRecord.deactivatedBy ?? user.id : null;

  const record = await ExpenseParty.findOneAndUpdate(
    {
      _id: partyId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  return serializeExpenseParty(record);
};

export const updateExpensePartyStatus = async ({ partyId, input, user }) => {
  const nextStatus = PARTY_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active";
  const record = await ExpenseParty.findOneAndUpdate(
    {
      _id: partyId,
      schoolId: user.schoolId,
    },
    {
      status: nextStatus,
      updatedBy: user.id,
      deactivatedAt: nextStatus === "inactive" ? new Date() : null,
      deactivatedBy: nextStatus === "inactive" ? user.id : null,
    },
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  if (!record) {
    throw new ApiError(404, "Expense party not found.");
  }

  return serializeExpenseParty(record);
};

export const deactivateExpenseParty = async ({ partyId, user }) =>
  updateExpensePartyStatus({
    partyId,
    user,
    input: {
      status: "inactive",
    },
  });

export const listExpenseEntries = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
    paymentStatus: normalizeString(query.paymentStatus),
    categoryId: normalizeString(query.categoryId),
    partyId: normalizeString(query.partyId),
    paymentModeName: normalizeString(query.paymentModeName),
    startDate: normalizeString(query.startDate),
    endDate: normalizeString(query.endDate),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildExpenseQuery({
    filters,
    schoolId: user.schoolId,
  });
  const [records, total] = await Promise.all([
    ExpenseEntry.find(listQuery)
      .sort({ expenseDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ExpenseEntry.countDocuments(listQuery),
  ]);

  return buildPaginatedResponse({
    records,
    total,
    page,
    limit,
    filters,
    serializer: serializeExpenseEntry,
  });
};

export const getExpenseEntryById = async ({ expenseId, user }) =>
  serializeExpenseEntry(
    await findExpenseOrThrow({
      expenseId,
      schoolId: user.schoolId,
    }),
  );

export const createExpenseEntry = async ({ input, user }) => {
  const payload = await buildExpensePayload({
    input,
    schoolId: user.schoolId,
    userId: user.id,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const created = await ExpenseEntry.create(payload);
  const record = await ExpenseEntry.findById(created._id).lean();
  await syncCashbookEntryForExpense({
    expense: record,
    userId: user.id,
  });

  return serializeExpenseEntry(record);
};

export const updateExpenseEntry = async ({ expenseId, input, user }) => {
  const currentRecord = await findExpenseOrThrow({
    expenseId,
    schoolId: user.schoolId,
  });
  const payload = await buildExpensePayload({
    input,
    schoolId: user.schoolId,
    currentRecord,
    userId: user.id,
  });

  payload.updatedBy = user.id;

  const record = await ExpenseEntry.findOneAndUpdate(
    {
      _id: expenseId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  await syncCashbookEntryForExpense({
    expense: record,
    userId: user.id,
  });

  return serializeExpenseEntry(record);
};

export const updateExpenseEntryStatus = async ({ expenseId, input, user }) => {
  const currentRecord = await findExpenseOrThrow({
    expenseId,
    schoolId: user.schoolId,
  });
  const nextStatus = EXPENSE_STATUS_VALUES.includes(input.status)
    ? input.status
    : currentRecord.status;
  const paymentStatus = resolvePaymentStatus(nextStatus);
  const record = await ExpenseEntry.findOneAndUpdate(
    {
      _id: expenseId,
      schoolId: user.schoolId,
    },
    {
      status: nextStatus,
      paymentStatus,
      updatedBy: user.id,
      approvedAt:
        nextStatus === "posted" ? currentRecord.approvedAt ?? new Date() : null,
      approvedBy:
        nextStatus === "posted" ? currentRecord.approvedBy ?? user.id : null,
      cancelledAt:
        nextStatus === "cancelled" ? currentRecord.cancelledAt ?? new Date() : null,
      cancelledBy:
        nextStatus === "cancelled" ? currentRecord.cancelledBy ?? user.id : null,
    },
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  if (!record) {
    throw new ApiError(404, "Expense entry not found.");
  }

  await syncCashbookEntryForExpense({
    expense: record,
    userId: user.id,
  });

  return serializeExpenseEntry(record);
};

export const deactivateExpenseEntry = async ({ expenseId, user }) =>
  updateExpenseEntryStatus({
    expenseId,
    user,
    input: {
      status: "cancelled",
    },
  });

export const listCashbookEntries = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
    categoryId: normalizeString(query.categoryId),
    partyId: normalizeString(query.partyId),
    paymentModeName: normalizeString(query.paymentModeName),
    startDate: normalizeString(query.startDate),
    endDate: normalizeString(query.endDate),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildCashbookQuery({
    filters,
    schoolId: user.schoolId,
  });
  const [records, total] = await Promise.all([
    CashbookEntry.find(listQuery)
      .sort({ transactionDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    CashbookEntry.countDocuments(listQuery),
  ]);

  return buildPaginatedResponse({
    records,
    total,
    page,
    limit,
    filters,
    serializer: serializeCashbookEntry,
  });
};

export const getExpensesSummary = async ({ user }) => {
  const currentMonthStart = new Date();
  currentMonthStart.setDate(1);
  currentMonthStart.setHours(0, 0, 0, 0);

  const [
    activeCategories,
    activeParties,
    expenseAggregate,
    monthlyAggregate,
    activeCashbookEntries,
    recentTransactions,
  ] = await Promise.all([
    ExpenseCategory.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    ExpenseParty.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    ExpenseEntry.aggregate([
      {
        $match: {
          schoolId: user.schoolId,
        },
      },
      {
        $group: {
          _id: null,
          totalExpenses: {
            $sum: {
              $cond: [{ $eq: ["$status", "posted"] }, "$totalAmount", 0],
            },
          },
          draftCount: {
            $sum: {
              $cond: [{ $eq: ["$status", "draft"] }, 1, 0],
            },
          },
          postedCount: {
            $sum: {
              $cond: [{ $eq: ["$status", "posted"] }, 1, 0],
            },
          },
        },
      },
    ]),
    ExpenseEntry.aggregate([
      {
        $match: {
          schoolId: user.schoolId,
          status: "posted",
          expenseDate: {
            $gte: currentMonthStart,
          },
        },
      },
      {
        $group: {
          _id: null,
          totalAmount: {
            $sum: "$totalAmount",
          },
        },
      },
    ]),
    CashbookEntry.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    CashbookEntry.find({
      schoolId: user.schoolId,
    })
      .sort({ transactionDate: -1, createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const totals = expenseAggregate[0] ?? {
    totalExpenses: 0,
    draftCount: 0,
    postedCount: 0,
  };
  const monthlyTotals = monthlyAggregate[0] ?? {
    totalAmount: 0,
  };

  return {
    metrics: [
      {
        title: "Expense Categories",
        value: activeCategories,
        context: "Active expense heads available for finance operations.",
      },
      {
        title: "Active Parties",
        value: activeParties,
        context: "Vendors and finance counterparties available for vouchers.",
      },
      {
        title: "Posted Expenses",
        value: `INR ${Number(totals.totalExpenses ?? 0).toFixed(0)}`,
        context: `${totals.postedCount} posted expense vouchers recorded so far.`,
      },
      {
        title: "Draft Vouchers",
        value: totals.draftCount,
        context: "Expense entries still pending final posting or review.",
      },
    ],
    financeSnapshot: {
      totalExpenses: Number(totals.totalExpenses ?? 0),
      postedCount: Number(totals.postedCount ?? 0),
      draftCount: Number(totals.draftCount ?? 0),
      monthlyExpenseTotal: Number(monthlyTotals.totalAmount ?? 0),
      activeCashbookEntries,
    },
    recentTransactions: recentTransactions.map(serializeCashbookEntry),
  };
};

export const canAccessExpensesRead = (user) =>
  user.role === ROLES.ADMIN ||
  (user.role === ROLES.STAFF &&
    (user.permissions ?? []).includes(PERMISSIONS.EXPENSES_READ));
