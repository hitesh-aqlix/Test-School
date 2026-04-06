import mongoose from "mongoose";

import { PERMISSIONS } from "../constants/permissions.js";
import { ROLES } from "../constants/roles.js";
import {
  FEE_ASSIGNMENT_PAYMENT_STATUS_VALUES,
  FEE_BILLING_CYCLE_VALUES,
  FEE_DISCOUNT_TYPE_VALUES,
  FEE_PAYMENT_STATUS_VALUES,
  FEE_STATUS_VALUES,
} from "../constants/fees.js";
import FeePayment from "../models/FeePayment.js";
import FeeStructure from "../models/FeeStructure.js";
import StudentFeeAssignment from "../models/StudentFeeAssignment.js";
import Student from "../models/Student.js";
import ApiError from "../utils/apiError.js";
import {
  serializeFeeAssignment,
  serializeFeePayment,
  serializeFeeStructure,
} from "../utils/feeSerializer.js";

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

const calculateDiscountAmount = ({ amount, discountType, discountValue }) => {
  const normalizedAmount = Math.max(normalizeNumber(amount, 0), 0);
  const normalizedDiscountValue = Math.max(normalizeNumber(discountValue, 0), 0);

  if (discountType === "flat") {
    return Math.min(normalizedDiscountValue, normalizedAmount);
  }

  if (discountType === "percentage") {
    return Math.min(
      normalizedAmount,
      (normalizedAmount * normalizedDiscountValue) / 100,
    );
  }

  return 0;
};

const buildFeeItemPayload = (item, index) => {
  const feeTypeName = normalizeString(item.feeTypeName);
  const amount = Math.max(normalizeNumber(item.amount, 0), 0);
  const discountType = FEE_DISCOUNT_TYPE_VALUES.includes(item.discountType)
    ? item.discountType
    : "none";
  const discountValue = Math.max(normalizeNumber(item.discountValue, 0), 0);
  const concessionAmount = Math.max(normalizeNumber(item.concessionAmount, 0), 0);

  if (!feeTypeName) {
    throw new ApiError(422, `Fee item ${index + 1} requires a fee type name.`);
  }

  if (amount <= 0) {
    throw new ApiError(422, `Fee item ${index + 1} requires a valid amount.`);
  }

  const discountAmount = calculateDiscountAmount({
    amount,
    discountType,
    discountValue,
  });
  const netAmount = Math.max(amount - discountAmount - concessionAmount, 0);

  return {
    feeTypeName,
    feeTypeCode: normalizeString(item.feeTypeCode),
    amount,
    discountType,
    discountValue,
    discountAmount,
    concessionAmount,
    netAmount,
    isOptional: Boolean(item.isOptional),
    isRecurring: Boolean(item.isRecurring),
    notes: normalizeString(item.notes),
  };
};

const calculateItemTotals = (items = []) =>
  items.reduce(
    (totals, item) => ({
      grossAmount: totals.grossAmount + item.amount,
      totalDiscountAmount: totals.totalDiscountAmount + (item.discountAmount ?? 0),
      totalConcessionAmount:
        totals.totalConcessionAmount + (item.concessionAmount ?? 0),
      netAmount: totals.netAmount + (item.netAmount ?? item.amount),
    }),
    {
      grossAmount: 0,
      totalDiscountAmount: 0,
      totalConcessionAmount: 0,
      netAmount: 0,
    },
  );

const findStructureOrThrow = async ({ structureId, schoolId }) => {
  const structure = await FeeStructure.findOne({
    _id: structureId,
    schoolId,
  }).lean();

  if (!structure) {
    throw new ApiError(404, "Fee structure record not found.");
  }

  return structure;
};

const findAssignmentOrThrow = async ({ assignmentId, schoolId }) => {
  const assignment = await StudentFeeAssignment.findOne({
    _id: assignmentId,
    schoolId,
  }).lean();

  if (!assignment) {
    throw new ApiError(404, "Student fee assignment not found.");
  }

  return assignment;
};

const resolveSelfStudentQuery = (user) => {
  const conditions = [
    ...(mongoose.Types.ObjectId.isValid(user.id)
      ? [{ user: new mongoose.Types.ObjectId(user.id) }]
      : []),
    ...(user.email
      ? [
          { "portalAccess.email": user.email.toLowerCase() },
          { "contactInfo.email": user.email.toLowerCase() },
        ]
      : []),
    ...(user.profile?.admissionNumber
      ? [{ "academicInfo.admissionNumber": user.profile.admissionNumber }]
      : []),
  ];

  if (conditions.length === 0) {
    return {
      schoolId: user.schoolId,
      _id: null,
    };
  }

  return {
    schoolId: user.schoolId,
    $or: conditions,
  };
};

const resolveAssignmentPaymentStatus = ({
  payableAmount,
  paidAmount,
  totalPaymentDiscountAmount,
}) => {
  const normalizedPayableAmount = Number(payableAmount ?? 0);
  const normalizedPaidAmount = Number(paidAmount ?? 0);
  const normalizedPaymentDiscountAmount = Number(totalPaymentDiscountAmount ?? 0);

  if (
    normalizedPayableAmount > 0 &&
    normalizedPaidAmount + normalizedPaymentDiscountAmount >= normalizedPayableAmount
  ) {
    return "paid";
  }

  if (normalizedPaidAmount > 0 || normalizedPaymentDiscountAmount > 0) {
    return "partial";
  }

  return "unpaid";
};

const resolveStudentSnapshot = async ({ studentId, schoolId }) => {
  const student = await Student.findOne({
    _id: studentId,
    schoolId,
  }).lean();

  if (!student) {
    throw new ApiError(404, "Student record not found for fee assignment.");
  }

  return {
    studentId: student._id,
    snapshot: {
      fullName:
        `${student.basicProfile?.firstName ?? ""} ${student.basicProfile?.lastName ?? ""}`.trim(),
      admissionNumber: normalizeString(student.academicInfo?.admissionNumber),
      rollNumber: normalizeString(student.academicInfo?.rollNumber),
      className: normalizeString(student.academicInfo?.className),
      section: normalizeString(student.academicInfo?.section),
    },
    academicYear: normalizeString(student.academicInfo?.academicYear),
  };
};

const buildStructurePayload = ({ input, schoolId }) => {
  const feeItems = Array.isArray(input.feeItems)
    ? input.feeItems.map((item, index) => buildFeeItemPayload(item, index))
    : [];

  if (feeItems.length === 0) {
    throw new ApiError(422, "At least one fee item is required.");
  }

  const totals = calculateItemTotals(feeItems);

  return {
    schoolId,
    title: normalizeString(input.title),
    code: normalizeString(input.code),
    academicYear: normalizeString(input.academicYear),
    className: normalizeString(input.className),
    section: normalizeString(input.section),
    billingCycle: FEE_BILLING_CYCLE_VALUES.includes(input.billingCycle)
      ? input.billingCycle
      : "term",
    dueDate: normalizeDate(input.dueDate),
    description: normalizeString(input.description),
    feeItems,
    ...totals,
    status: FEE_STATUS_VALUES.includes(input.status) ? input.status : "active",
  };
};

const ensureUniqueStructure = async ({
  schoolId,
  payload,
  excludeStructureId = null,
}) => {
  const duplicateRecord = await FeeStructure.findOne({
    schoolId,
    title: payload.title,
    academicYear: payload.academicYear,
    className: payload.className,
    section: payload.section,
    ...(excludeStructureId ? { _id: { $ne: excludeStructureId } } : {}),
  }).lean();

  if (duplicateRecord) {
    throw new ApiError(
      409,
      "A fee structure with the same title and class mapping already exists.",
    );
  }
};

const buildStructureQuery = ({ filters, schoolId }) => {
  const query = {
    schoolId,
  };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { title: regex },
      { code: regex },
      { academicYear: regex },
      { className: regex },
      { section: regex },
      { "feeItems.feeTypeName": regex },
    ];
  }

  if (FEE_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  if (filters.academicYear) {
    query.academicYear = filters.academicYear;
  }

  if (filters.className) {
    query.className = filters.className;
  }

  if (filters.section) {
    query.section = filters.section;
  }

  return query;
};

export const listFeeStructures = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
    academicYear: normalizeString(query.academicYear),
    className: normalizeString(query.className),
    section: normalizeString(query.section),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildStructureQuery({
    filters,
    schoolId: user.schoolId,
  });
  const [records, total] = await Promise.all([
    FeeStructure.find(listQuery)
      .sort({ academicYear: -1, className: 1, title: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    FeeStructure.countDocuments(listQuery),
  ]);

  return {
    records: records.map(serializeFeeStructure),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      filters,
    },
  };
};

export const getFeeStructureById = async ({ structureId, user }) => {
  const record = await findStructureOrThrow({
    structureId,
    schoolId: user.schoolId,
  });

  return serializeFeeStructure(record);
};

export const createFeeStructure = async ({ input, user }) => {
  const payload = buildStructurePayload({
    input,
    schoolId: user.schoolId,
  });

  if (!payload.title || !payload.academicYear || !payload.className) {
    throw new ApiError(422, "Title, academic year, and class name are required.");
  }

  await ensureUniqueStructure({
    schoolId: user.schoolId,
    payload,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const createdRecord = await FeeStructure.create(payload);
  const record = await FeeStructure.findById(createdRecord._id).lean();
  return serializeFeeStructure(record);
};

export const updateFeeStructure = async ({ structureId, input, user }) => {
  const currentRecord = await findStructureOrThrow({
    structureId,
    schoolId: user.schoolId,
  });
  const payload = buildStructurePayload({
    input: {
      ...currentRecord,
      ...input,
    },
    schoolId: user.schoolId,
  });

  await ensureUniqueStructure({
    schoolId: user.schoolId,
    payload,
    excludeStructureId: structureId,
  });

  payload.updatedBy = user.id;
  payload.deactivatedAt =
    payload.status === "inactive" ? currentRecord.deactivatedAt ?? new Date() : null;
  payload.deactivatedBy =
    payload.status === "inactive"
      ? currentRecord.deactivatedBy ?? user.id
      : null;

  const updatedRecord = await FeeStructure.findOneAndUpdate(
    {
      _id: structureId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  return serializeFeeStructure(updatedRecord);
};

export const updateFeeStructureStatus = async ({
  structureId,
  input,
  user,
}) => {
  const nextStatus = FEE_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active";
  const updatedRecord = await FeeStructure.findOneAndUpdate(
    {
      _id: structureId,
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

  if (!updatedRecord) {
    throw new ApiError(404, "Fee structure record not found.");
  }

  return serializeFeeStructure(updatedRecord);
};

export const deactivateFeeStructure = async ({ structureId, user }) =>
  updateFeeStructureStatus({
    structureId,
    user,
    input: {
      status: "inactive",
    },
  });

const buildAssignmentPayload = async ({ input, schoolId, currentRecord = null }) => {
  const studentId = normalizeString(input.studentId ?? `${currentRecord?.studentId ?? ""}`);
  const structureId = normalizeString(input.feeStructureId ?? `${currentRecord?.feeStructureId ?? ""}`);
  const studentContext = await resolveStudentSnapshot({
    studentId,
    schoolId,
  });
  const structure =
    structureId && mongoose.Types.ObjectId.isValid(structureId)
      ? await FeeStructure.findOne({
          _id: structureId,
          schoolId,
        }).lean()
      : null;
  const rawItems =
    input.feeItems ??
    structure?.feeItems ??
    currentRecord?.feeItems ??
    [];
  const feeItems = rawItems.map((item, index) => buildFeeItemPayload(item, index));
  const totals = calculateItemTotals(feeItems);
  const payableAmount = totals.netAmount;

  if (feeItems.length === 0) {
    throw new ApiError(422, "At least one fee item is required for assignment.");
  }

  return {
    schoolId,
    studentId: studentContext.studentId,
    feeStructureId:
      structure && mongoose.Types.ObjectId.isValid(structure._id)
        ? structure._id
        : null,
    assignmentLabel: normalizeString(
      input.assignmentLabel ?? structure?.title ?? currentRecord?.assignmentLabel,
    ),
    academicYear: normalizeString(
      input.academicYear ?? structure?.academicYear ?? studentContext.academicYear,
    ),
    billingCycle: FEE_BILLING_CYCLE_VALUES.includes(input.billingCycle)
      ? input.billingCycle
      : structure?.billingCycle ??
        currentRecord?.billingCycle ??
        "term",
    assignedOn: normalizeDate(input.assignedOn ?? currentRecord?.assignedOn) ?? new Date(),
    dueDate: normalizeDate(input.dueDate ?? structure?.dueDate ?? currentRecord?.dueDate),
    studentSnapshot: studentContext.snapshot,
    feeItems,
    grossAmount: totals.grossAmount,
    totalDiscountAmount: totals.totalDiscountAmount,
    totalConcessionAmount: totals.totalConcessionAmount,
    totalPaymentDiscountAmount: currentRecord?.totalPaymentDiscountAmount ?? 0,
    payableAmount,
    paidAmount: currentRecord?.paidAmount ?? 0,
    lateFeeCollectedAmount: currentRecord?.lateFeeCollectedAmount ?? 0,
    balanceAmount: Math.max(
      payableAmount -
        (currentRecord?.paidAmount ?? 0) -
        (currentRecord?.totalPaymentDiscountAmount ?? 0),
      0,
    ),
    receiptCount: currentRecord?.receiptCount ?? 0,
    paymentStatus: resolveAssignmentPaymentStatus({
      payableAmount,
      paidAmount: currentRecord?.paidAmount ?? 0,
      totalPaymentDiscountAmount: currentRecord?.totalPaymentDiscountAmount ?? 0,
    }),
    remarks: normalizeString(input.remarks ?? currentRecord?.remarks),
    status: FEE_STATUS_VALUES.includes(input.status) ? input.status : currentRecord?.status ?? "active",
  };
};

const ensureUniqueAssignment = async ({
  schoolId,
  payload,
  excludeAssignmentId = null,
}) => {
  const duplicateRecord = await StudentFeeAssignment.findOne({
    schoolId,
    studentId: payload.studentId,
    assignmentLabel: payload.assignmentLabel,
    academicYear: payload.academicYear,
    ...(excludeAssignmentId ? { _id: { $ne: excludeAssignmentId } } : {}),
  }).lean();

  if (duplicateRecord) {
    throw new ApiError(
      409,
      "A fee assignment with the same label already exists for this student.",
    );
  }
};

const buildAssignmentQuery = ({ filters, schoolId }) => {
  const query = {
    schoolId,
  };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { assignmentLabel: regex },
      { "studentSnapshot.fullName": regex },
      { "studentSnapshot.admissionNumber": regex },
      { academicYear: regex },
      { "studentSnapshot.className": regex },
    ];
  }

  if (FEE_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  if (FEE_ASSIGNMENT_PAYMENT_STATUS_VALUES.includes(filters.paymentStatus)) {
    query.paymentStatus = filters.paymentStatus;
  }

  if (filters.academicYear) {
    query.academicYear = filters.academicYear;
  }

  if (filters.className) {
    query["studentSnapshot.className"] = filters.className;
  }

  if (filters.section) {
    query["studentSnapshot.section"] = filters.section;
  }

  if (filters.studentId && mongoose.Types.ObjectId.isValid(filters.studentId)) {
    query.studentId = new mongoose.Types.ObjectId(filters.studentId);
  }

  if (filters.pendingOnly) {
    query.balanceAmount = {
      $gt: 0,
    };
  }

  return query;
};

const applyAssignmentFinanceSummary = async (assignmentId) => {
  const payments = await FeePayment.find({
    assignmentId,
    status: "posted",
  }).lean();
  const paymentTotals = payments.reduce(
    (totals, payment) => ({
      paidAmount: totals.paidAmount + Number(payment.amount ?? 0),
      totalPaymentDiscountAmount:
        totals.totalPaymentDiscountAmount + Number(payment.discountAppliedAmount ?? 0),
      lateFeeCollectedAmount:
        totals.lateFeeCollectedAmount + Number(payment.lateFeeAmount ?? 0),
      receiptCount: totals.receiptCount + 1,
    }),
    {
      paidAmount: 0,
      totalPaymentDiscountAmount: 0,
      lateFeeCollectedAmount: 0,
      receiptCount: 0,
    },
  );
  const assignment = await StudentFeeAssignment.findById(assignmentId).lean();

  if (!assignment) {
    throw new ApiError(404, "Student fee assignment not found.");
  }

  const balanceAmount = Math.max(
    Number(assignment.payableAmount ?? 0) -
      paymentTotals.paidAmount -
      paymentTotals.totalPaymentDiscountAmount,
    0,
  );
  const paymentStatus =
    resolveAssignmentPaymentStatus({
      payableAmount: assignment.payableAmount,
      paidAmount: paymentTotals.paidAmount,
      totalPaymentDiscountAmount: paymentTotals.totalPaymentDiscountAmount,
    });

  const updatedAssignment = await StudentFeeAssignment.findByIdAndUpdate(
    assignmentId,
    {
      ...paymentTotals,
      balanceAmount,
      paymentStatus,
    },
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  return serializeFeeAssignment(updatedAssignment);
};

export const listFeeAssignments = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status),
    paymentStatus: normalizeString(query.paymentStatus),
    academicYear: normalizeString(query.academicYear),
    className: normalizeString(query.className),
    section: normalizeString(query.section),
    studentId: normalizeString(query.studentId),
    pendingOnly: query.pendingOnly === "true" || query.pendingOnly === true,
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildAssignmentQuery({
    filters,
    schoolId: user.schoolId,
  });
  const [records, total] = await Promise.all([
    StudentFeeAssignment.find(listQuery)
      .sort({ dueDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StudentFeeAssignment.countDocuments(listQuery),
  ]);

  return {
    records: records.map(serializeFeeAssignment),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      filters,
    },
  };
};

export const getFeeAssignmentById = async ({ assignmentId, user }) => {
  const assignment = await findAssignmentOrThrow({
    assignmentId,
    schoolId: user.schoolId,
  });

  return serializeFeeAssignment(assignment);
};

export const createFeeAssignment = async ({ input, user }) => {
  const payload = await buildAssignmentPayload({
    input,
    schoolId: user.schoolId,
  });

  if (!payload.assignmentLabel || !payload.academicYear) {
    throw new ApiError(422, "Assignment label and academic year are required.");
  }

  await ensureUniqueAssignment({
    schoolId: user.schoolId,
    payload,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const createdRecord = await StudentFeeAssignment.create(payload);
  const record = await StudentFeeAssignment.findById(createdRecord._id).lean();
  return serializeFeeAssignment(record);
};

export const updateFeeAssignment = async ({ assignmentId, input, user }) => {
  const currentRecord = await findAssignmentOrThrow({
    assignmentId,
    schoolId: user.schoolId,
  });
  const payload = await buildAssignmentPayload({
    input,
    schoolId: user.schoolId,
    currentRecord,
  });

  await ensureUniqueAssignment({
    schoolId: user.schoolId,
    payload,
    excludeAssignmentId: assignmentId,
  });

  payload.updatedBy = user.id;
  payload.deactivatedAt =
    payload.status === "inactive" ? currentRecord.deactivatedAt ?? new Date() : null;
  payload.deactivatedBy =
    payload.status === "inactive"
      ? currentRecord.deactivatedBy ?? user.id
      : null;

  const updatedRecord = await StudentFeeAssignment.findOneAndUpdate(
    {
      _id: assignmentId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  return serializeFeeAssignment(updatedRecord);
};

export const updateFeeAssignmentStatus = async ({
  assignmentId,
  input,
  user,
}) => {
  const nextStatus = FEE_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active";
  const updatedRecord = await StudentFeeAssignment.findOneAndUpdate(
    {
      _id: assignmentId,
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

  if (!updatedRecord) {
    throw new ApiError(404, "Student fee assignment not found.");
  }

  return serializeFeeAssignment(updatedRecord);
};

export const deactivateFeeAssignment = async ({ assignmentId, user }) =>
  updateFeeAssignmentStatus({
    assignmentId,
    user,
    input: {
      status: "inactive",
    },
  });

const buildPaymentQuery = ({ filters, schoolId }) => {
  const query = {
    schoolId,
  };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { receiptNumber: regex },
      { assignmentLabel: regex },
      { paymentMode: regex },
      { "studentSnapshot.fullName": regex },
      { "studentSnapshot.admissionNumber": regex },
    ];
  }

  if (filters.assignmentId && mongoose.Types.ObjectId.isValid(filters.assignmentId)) {
    query.assignmentId = new mongoose.Types.ObjectId(filters.assignmentId);
  }

  if (filters.studentId && mongoose.Types.ObjectId.isValid(filters.studentId)) {
    query.studentId = new mongoose.Types.ObjectId(filters.studentId);
  }

  if (filters.paymentMode) {
    query.paymentMode = filters.paymentMode;
  }

  if (filters.status && FEE_PAYMENT_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  if (filters.startDate || filters.endDate) {
    query.paymentDate = {};

    if (filters.startDate) {
      query.paymentDate.$gte = normalizeDate(filters.startDate);
    }

    if (filters.endDate) {
      query.paymentDate.$lte = normalizeDate(filters.endDate);
    }
  }

  return query;
};

const generateReceiptNumber = async (schoolId) => {
  const today = new Date();
  const dateStamp = `${today.getFullYear()}${`${today.getMonth() + 1}`.padStart(2, "0")}${`${today.getDate()}`.padStart(2, "0")}`;
  const sequence = (await FeePayment.countDocuments({ schoolId })) + 1;

  return `RCPT-${dateStamp}-${`${sequence}`.padStart(4, "0")}`;
};

export const collectFeePayment = async ({ input, user }) => {
  const assignment = await findAssignmentOrThrow({
    assignmentId: input.assignmentId,
    schoolId: user.schoolId,
  });

  if (assignment.status !== "active") {
    throw new ApiError(409, "You can only collect payments on active assignments.");
  }

  const amount = Math.max(normalizeNumber(input.amount, 0), 0);
  const discountAppliedAmount = Math.max(
    normalizeNumber(input.discountAppliedAmount, 0),
    0,
  );

  if (amount <= 0) {
    throw new ApiError(422, "Payment amount must be greater than zero.");
  }

  if (amount + discountAppliedAmount > Number(assignment.balanceAmount ?? 0)) {
    throw new ApiError(
      409,
      "Payment amount exceeds the remaining payable balance.",
    );
  }

  const payload = {
    schoolId: user.schoolId,
    assignmentId: assignment._id,
    studentId: assignment.studentId,
    receiptNumber: await generateReceiptNumber(user.schoolId),
    assignmentLabel: assignment.assignmentLabel,
    academicYear: assignment.academicYear,
    paymentDate: normalizeDate(input.paymentDate) ?? new Date(),
    amount,
    lateFeeAmount: Math.max(normalizeNumber(input.lateFeeAmount, 0), 0),
    discountAppliedAmount,
    paymentMode: normalizeString(input.paymentMode),
    referenceNumber: normalizeString(input.referenceNumber),
    remarks: normalizeString(input.remarks),
    studentSnapshot: assignment.studentSnapshot,
    status: "posted",
    collectedBy: user.id,
  };

  if (!payload.paymentMode) {
    throw new ApiError(422, "Payment mode is required.");
  }

  const createdRecord = await FeePayment.create(payload);
  await applyAssignmentFinanceSummary(assignment._id);
  const record = await FeePayment.findById(createdRecord._id).lean();

  return serializeFeePayment(record);
};

export const listFeePayments = async ({ query, user }) => {
  const filters = {
    search: normalizeString(query.search),
    assignmentId: normalizeString(query.assignmentId),
    studentId: normalizeString(query.studentId),
    paymentMode: normalizeString(query.paymentMode),
    status: normalizeString(query.status),
    startDate: normalizeString(query.startDate),
    endDate: normalizeString(query.endDate),
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildPaymentQuery({
    filters,
    schoolId: user.schoolId,
  });
  const [records, total] = await Promise.all([
    FeePayment.find(listQuery)
      .sort({ paymentDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    FeePayment.countDocuments(listQuery),
  ]);

  return {
    records: records.map(serializeFeePayment),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      filters,
    },
  };
};

const buildLedgerResponse = ({ student, assignments, payments }) => {
  const serializedAssignments = assignments.map(serializeFeeAssignment);
  const serializedPayments = payments.map(serializeFeePayment);
  const summary = serializedAssignments.reduce(
    (totals, assignment) => ({
      payableAmount: totals.payableAmount + Number(assignment.payableAmount ?? 0),
      paidAmount: totals.paidAmount + Number(assignment.paidAmount ?? 0),
      balanceAmount: totals.balanceAmount + Number(assignment.balanceAmount ?? 0),
      lateFeeCollectedAmount:
        totals.lateFeeCollectedAmount + Number(assignment.lateFeeCollectedAmount ?? 0),
      receiptCount: totals.receiptCount + Number(assignment.receiptCount ?? 0),
    }),
    {
      payableAmount: 0,
      paidAmount: 0,
      balanceAmount: 0,
      lateFeeCollectedAmount: 0,
      receiptCount: 0,
    },
  );

  return {
    student,
    summary,
    assignments: serializedAssignments,
    payments: serializedPayments,
  };
};

export const getStudentFeeLedger = async ({ studentId, user }) => {
  const studentContext = await resolveStudentSnapshot({
    studentId,
    schoolId: user.schoolId,
  });
  const [assignments, payments] = await Promise.all([
    StudentFeeAssignment.find({
      schoolId: user.schoolId,
      studentId: studentContext.studentId,
    })
      .sort({ dueDate: 1, createdAt: -1 })
      .lean(),
    FeePayment.find({
      schoolId: user.schoolId,
      studentId: studentContext.studentId,
      status: "posted",
    })
      .sort({ paymentDate: -1, createdAt: -1 })
      .lean(),
  ]);

  return buildLedgerResponse({
    student: studentContext.snapshot,
    assignments,
    payments,
  });
};

export const getMyFeeLedger = async (user) => {
  const student = await Student.findOne(resolveSelfStudentQuery(user)).lean();

  if (!student) {
    throw new ApiError(404, "No student profile is linked to the current account.");
  }

  return getStudentFeeLedger({
    studentId: `${student._id}`,
    user,
  });
};

export const getPendingFeeAssignments = async ({ query, user }) =>
  listFeeAssignments({
    query: {
      ...query,
      pendingOnly: true,
    },
    user,
  });

export const getFeeModuleSummary = async ({ user }) => {
  const [
    activeStructures,
    activeAssignments,
    pendingAssignments,
    totalPayments,
    assignmentTotals,
  ] = await Promise.all([
    FeeStructure.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    StudentFeeAssignment.countDocuments({
      schoolId: user.schoolId,
      status: "active",
    }),
    StudentFeeAssignment.countDocuments({
      schoolId: user.schoolId,
      status: "active",
      balanceAmount: {
        $gt: 0,
      },
    }),
    FeePayment.aggregate([
      {
        $match: {
          schoolId: user.schoolId,
          status: "posted",
        },
      },
      {
        $group: {
          _id: null,
          amountCollected: {
            $sum: "$amount",
          },
          lateFeeCollected: {
            $sum: "$lateFeeAmount",
          },
        },
      },
    ]),
    StudentFeeAssignment.aggregate([
      {
        $match: {
          schoolId: user.schoolId,
          status: "active",
        },
      },
      {
        $group: {
          _id: null,
          totalPayable: {
            $sum: "$payableAmount",
          },
          totalBalance: {
            $sum: "$balanceAmount",
          },
        },
      },
    ]),
  ]);
  const paymentAggregate = totalPayments[0] ?? {
    amountCollected: 0,
    lateFeeCollected: 0,
  };
  const assignmentAggregate = assignmentTotals[0] ?? {
    totalPayable: 0,
    totalBalance: 0,
  };

  return {
    metrics: [
      {
        title: "Fee Structures",
        value: activeStructures,
        context: "Active structure templates configured for student billing cycles.",
      },
      {
        title: "Active Assignments",
        value: activeAssignments,
        context: "Student fee assignments currently driving fee ledgers and collections.",
      },
      {
        title: "Collected Fees",
        value: `INR ${Number(paymentAggregate.amountCollected ?? 0).toFixed(0)}`,
        context: "Posted cash collections recorded against student assignments.",
      },
      {
        title: "Pending Dues",
        value: `INR ${Number(assignmentAggregate.totalBalance ?? 0).toFixed(0)}`,
        context: `${pendingAssignments} assignments still have outstanding balances.`,
      },
    ],
    collectionSummary: {
      amountCollected: Number(paymentAggregate.amountCollected ?? 0),
      lateFeeCollected: Number(paymentAggregate.lateFeeCollected ?? 0),
      totalPayable: Number(assignmentAggregate.totalPayable ?? 0),
      totalBalance: Number(assignmentAggregate.totalBalance ?? 0),
    },
  };
};

export const canAccessFeesRead = (user) =>
  user.role === ROLES.ADMIN ||
  (user.role === ROLES.STAFF &&
    (user.permissions ?? []).includes(PERMISSIONS.FEES_READ));
