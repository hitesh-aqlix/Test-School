import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createMasterRecord,
  deactivateMasterRecord,
  getMasterRecordById,
  listMasterRecords,
  updateMasterRecord,
  updateMasterRecordStatus,
} from "../services/masterSetup.service.js";

export const getMasterSetupRecords = asyncHandler(async (req, res) => {
  const result = await listMasterRecords({
    masterKey: req.params.masterKey,
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: `${result.definition.pluralLabel} fetched successfully.`,
    data: result.records,
    meta: result.meta,
  });
});

export const createMasterSetupRecord = asyncHandler(async (req, res) => {
  const record = await createMasterRecord({
    masterKey: req.params.masterKey,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: `${record.masterLabel} created successfully.`,
    data: record,
  });
});

export const getMasterSetupRecord = asyncHandler(async (req, res) => {
  const record = await getMasterRecordById({
    masterKey: req.params.masterKey,
    recordId: req.params.recordId,
    user: req.user,
  });

  sendSuccess(res, {
    message: `${record.masterLabel} fetched successfully.`,
    data: record,
  });
});

export const updateMasterSetupRecord = asyncHandler(async (req, res) => {
  const record = await updateMasterRecord({
    masterKey: req.params.masterKey,
    recordId: req.params.recordId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: `${record.masterLabel} updated successfully.`,
    data: record,
  });
});

export const updateMasterSetupRecordStatus = asyncHandler(async (req, res) => {
  const record = await updateMasterRecordStatus({
    masterKey: req.params.masterKey,
    recordId: req.params.recordId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: `${record.masterLabel} status updated successfully.`,
    data: record,
  });
});

export const deactivateMasterSetupRecord = asyncHandler(async (req, res) => {
  const record = await deactivateMasterRecord({
    masterKey: req.params.masterKey,
    recordId: req.params.recordId,
    user: req.user,
  });

  sendSuccess(res, {
    message: `${record.masterLabel} deactivated successfully.`,
    data: record,
  });
});
