import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createExpenseCategory,
  createExpenseEntry,
  createExpenseParty,
  deactivateExpenseCategory,
  deactivateExpenseEntry,
  deactivateExpenseParty,
  getExpenseCategoryById,
  getExpenseEntryById,
  getExpensePartyById,
  getExpensesSummary,
  listCashbookEntries,
  listExpenseCategories,
  listExpenseEntries,
  listExpenseParties,
  updateExpenseCategory,
  updateExpenseCategoryStatus,
  updateExpenseEntry,
  updateExpenseEntryStatus,
  updateExpenseParty,
  updateExpensePartyStatus,
} from "../services/expenses.service.js";

export const getExpenseSummary = asyncHandler(async (req, res) => {
  const summary = await getExpensesSummary({
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense summary fetched successfully.",
    data: summary,
  });
});

export const getExpenseCategories = asyncHandler(async (req, res) => {
  const result = await listExpenseCategories({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense categories fetched successfully.",
    data: result.records,
    meta: result.meta,
  });
});

export const getExpenseCategory = asyncHandler(async (req, res) => {
  const record = await getExpenseCategoryById({
    categoryId: req.params.categoryId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense category fetched successfully.",
    data: record,
  });
});

export const addExpenseCategory = asyncHandler(async (req, res) => {
  const record = await createExpenseCategory({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Expense category created successfully.",
    data: record,
  });
});

export const editExpenseCategory = asyncHandler(async (req, res) => {
  const record = await updateExpenseCategory({
    categoryId: req.params.categoryId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense category updated successfully.",
    data: record,
  });
});

export const editExpenseCategoryStatus = asyncHandler(async (req, res) => {
  const record = await updateExpenseCategoryStatus({
    categoryId: req.params.categoryId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense category status updated successfully.",
    data: record,
  });
});

export const removeExpenseCategory = asyncHandler(async (req, res) => {
  const record = await deactivateExpenseCategory({
    categoryId: req.params.categoryId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense category deactivated successfully.",
    data: record,
  });
});

export const getExpenseParties = asyncHandler(async (req, res) => {
  const result = await listExpenseParties({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense parties fetched successfully.",
    data: result.records,
    meta: result.meta,
  });
});

export const getExpenseParty = asyncHandler(async (req, res) => {
  const record = await getExpensePartyById({
    partyId: req.params.partyId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense party fetched successfully.",
    data: record,
  });
});

export const addExpenseParty = asyncHandler(async (req, res) => {
  const record = await createExpenseParty({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Expense party created successfully.",
    data: record,
  });
});

export const editExpenseParty = asyncHandler(async (req, res) => {
  const record = await updateExpenseParty({
    partyId: req.params.partyId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense party updated successfully.",
    data: record,
  });
});

export const editExpensePartyStatus = asyncHandler(async (req, res) => {
  const record = await updateExpensePartyStatus({
    partyId: req.params.partyId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense party status updated successfully.",
    data: record,
  });
});

export const removeExpenseParty = asyncHandler(async (req, res) => {
  const record = await deactivateExpenseParty({
    partyId: req.params.partyId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense party deactivated successfully.",
    data: record,
  });
});

export const getExpenseEntries = asyncHandler(async (req, res) => {
  const result = await listExpenseEntries({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense entries fetched successfully.",
    data: result.records,
    meta: result.meta,
  });
});

export const getExpenseEntry = asyncHandler(async (req, res) => {
  const record = await getExpenseEntryById({
    expenseId: req.params.expenseId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense entry fetched successfully.",
    data: record,
  });
});

export const addExpenseEntry = asyncHandler(async (req, res) => {
  const record = await createExpenseEntry({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Expense entry created successfully.",
    data: record,
  });
});

export const editExpenseEntry = asyncHandler(async (req, res) => {
  const record = await updateExpenseEntry({
    expenseId: req.params.expenseId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense entry updated successfully.",
    data: record,
  });
});

export const editExpenseEntryStatus = asyncHandler(async (req, res) => {
  const record = await updateExpenseEntryStatus({
    expenseId: req.params.expenseId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense entry status updated successfully.",
    data: record,
  });
});

export const removeExpenseEntry = asyncHandler(async (req, res) => {
  const record = await deactivateExpenseEntry({
    expenseId: req.params.expenseId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Expense entry cancelled successfully.",
    data: record,
  });
});

export const getCashbookTransactions = asyncHandler(async (req, res) => {
  const result = await listCashbookEntries({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Cashbook transactions fetched successfully.",
    data: result.records,
    meta: result.meta,
  });
});
