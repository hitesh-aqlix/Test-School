const jsonClone = (value) => JSON.parse(JSON.stringify(value));

const baseSerialize = (record) => {
  const normalizedRecord = jsonClone(record);
  const { _id, __v, ...rest } = normalizedRecord;

  return {
    id: _id,
    ...rest,
  };
};

export const serializeExpenseCategory = (record) => {
  const normalizedRecord = baseSerialize(record);

  return {
    ...normalizedRecord,
    title: normalizedRecord.categoryName,
    summary: normalizedRecord.categoryCode || normalizedRecord.description,
  };
};

export const serializeExpenseParty = (record) => {
  const normalizedRecord = baseSerialize(record);

  return {
    ...normalizedRecord,
    title: normalizedRecord.partyName,
    summary:
      normalizedRecord.contactPerson ||
      normalizedRecord.phoneNumber ||
      normalizedRecord.email,
  };
};

export const serializeExpenseEntry = (record) => {
  const normalizedRecord = baseSerialize(record);

  return {
    ...normalizedRecord,
    title: normalizedRecord.expenseTitle,
    summary: `${normalizedRecord.voucherNumber} | ${normalizedRecord.totalAmount}`,
  };
};

export const serializeCashbookEntry = (record) => {
  const normalizedRecord = baseSerialize(record);

  return {
    ...normalizedRecord,
    title: normalizedRecord.voucherNumber,
    summary:
      normalizedRecord.partySnapshot?.partyName ||
      normalizedRecord.categorySnapshot?.categoryName ||
      normalizedRecord.description,
  };
};
