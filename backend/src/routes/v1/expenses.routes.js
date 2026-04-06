import { Router } from "express";

import { PERMISSIONS } from "../../constants/permissions.js";
import { ROLES } from "../../constants/roles.js";
import {
  addExpenseCategory,
  addExpenseEntry,
  addExpenseParty,
  editExpenseCategory,
  editExpenseCategoryStatus,
  editExpenseEntry,
  editExpenseEntryStatus,
  editExpenseParty,
  editExpensePartyStatus,
  getCashbookTransactions,
  getExpenseCategories,
  getExpenseCategory,
  getExpenseEntries,
  getExpenseEntry,
  getExpenseParties,
  getExpenseParty,
  getExpenseSummary,
  removeExpenseCategory,
  removeExpenseEntry,
  removeExpenseParty,
} from "../../controllers/expenses.controller.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import {
  cashbookListValidation,
  expenseCategoryBodyValidation,
  expenseCategoryIdValidation,
  expenseCategoryListValidation,
  expenseCategoryStatusValidation,
  expenseEntryBodyValidation,
  expenseEntryIdValidation,
  expenseEntryListValidation,
  expenseEntryStatusValidation,
  expensePartyBodyValidation,
  expensePartyIdValidation,
  expensePartyListValidation,
  expensePartyStatusValidation,
} from "../../validators/expenses.validator.js";

const router = Router();

const readAccess = authorize({
  roles: [ROLES.ADMIN, ROLES.STAFF],
  permissions: [PERMISSIONS.EXPENSES_READ],
});

const manageAccess = authorize({
  roles: [ROLES.ADMIN, ROLES.STAFF],
  permissions: [PERMISSIONS.EXPENSES_MANAGE],
});

router.get("/summary", readAccess, getExpenseSummary);

router.get(
  "/categories",
  readAccess,
  expenseCategoryListValidation,
  validateRequest,
  getExpenseCategories,
);

router.post(
  "/categories",
  manageAccess,
  expenseCategoryBodyValidation,
  validateRequest,
  addExpenseCategory,
);

router.get(
  "/categories/:categoryId",
  readAccess,
  expenseCategoryIdValidation,
  validateRequest,
  getExpenseCategory,
);

router.put(
  "/categories/:categoryId",
  manageAccess,
  [...expenseCategoryIdValidation, ...expenseCategoryBodyValidation],
  validateRequest,
  editExpenseCategory,
);

router.patch(
  "/categories/:categoryId/status",
  manageAccess,
  expenseCategoryStatusValidation,
  validateRequest,
  editExpenseCategoryStatus,
);

router.delete(
  "/categories/:categoryId",
  manageAccess,
  expenseCategoryIdValidation,
  validateRequest,
  removeExpenseCategory,
);

router.get(
  "/parties",
  readAccess,
  expensePartyListValidation,
  validateRequest,
  getExpenseParties,
);

router.post(
  "/parties",
  manageAccess,
  expensePartyBodyValidation,
  validateRequest,
  addExpenseParty,
);

router.get(
  "/parties/:partyId",
  readAccess,
  expensePartyIdValidation,
  validateRequest,
  getExpenseParty,
);

router.put(
  "/parties/:partyId",
  manageAccess,
  [...expensePartyIdValidation, ...expensePartyBodyValidation],
  validateRequest,
  editExpenseParty,
);

router.patch(
  "/parties/:partyId/status",
  manageAccess,
  expensePartyStatusValidation,
  validateRequest,
  editExpensePartyStatus,
);

router.delete(
  "/parties/:partyId",
  manageAccess,
  expensePartyIdValidation,
  validateRequest,
  removeExpenseParty,
);

router.get(
  "/entries",
  readAccess,
  expenseEntryListValidation,
  validateRequest,
  getExpenseEntries,
);

router.post(
  "/entries",
  manageAccess,
  expenseEntryBodyValidation,
  validateRequest,
  addExpenseEntry,
);

router.get(
  "/entries/:expenseId",
  readAccess,
  expenseEntryIdValidation,
  validateRequest,
  getExpenseEntry,
);

router.put(
  "/entries/:expenseId",
  manageAccess,
  [...expenseEntryIdValidation, ...expenseEntryBodyValidation],
  validateRequest,
  editExpenseEntry,
);

router.patch(
  "/entries/:expenseId/status",
  manageAccess,
  expenseEntryStatusValidation,
  validateRequest,
  editExpenseEntryStatus,
);

router.delete(
  "/entries/:expenseId",
  manageAccess,
  expenseEntryIdValidation,
  validateRequest,
  removeExpenseEntry,
);

router.get(
  "/cashbook",
  readAccess,
  cashbookListValidation,
  validateRequest,
  getCashbookTransactions,
);

export default router;
