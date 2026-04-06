const jsonClone = (value) => JSON.parse(JSON.stringify(value));

export const serializeFeeStructure = (record) => {
  const normalizedRecord = jsonClone(record);
  const { _id, __v, ...rest } = normalizedRecord;

  return {
    id: _id,
    title: rest.title,
    summary: `${rest.academicYear} | ${rest.className}${rest.section ? ` (${rest.section})` : ""} | ${rest.netAmount}`,
    ...rest,
  };
};

export const serializeFeeAssignment = (record) => {
  const normalizedRecord = jsonClone(record);
  const { _id, __v, ...rest } = normalizedRecord;
  const isOverdue =
    rest.balanceAmount > 0 &&
    rest.dueDate &&
    new Date(rest.dueDate).getTime() < new Date().setHours(0, 0, 0, 0);

  return {
    id: _id,
    title: rest.assignmentLabel,
    summary: `${rest.studentSnapshot?.fullName} | ${rest.payableAmount}`,
    isOverdue,
    ...rest,
  };
};

export const serializeFeePayment = (record) => {
  const normalizedRecord = jsonClone(record);
  const { _id, __v, ...rest } = normalizedRecord;

  return {
    id: _id,
    title: rest.receiptNumber,
    summary: `${rest.studentSnapshot?.fullName} | ${rest.amount}`,
    receiptTotal: Number(rest.amount ?? 0) + Number(rest.lateFeeAmount ?? 0),
    ...rest,
  };
};
