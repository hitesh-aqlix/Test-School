const jsonClone = (value) => JSON.parse(JSON.stringify(value));

const baseSerialize = (record) => {
  const normalizedRecord = jsonClone(record);
  const { _id, __v, ...rest } = normalizedRecord;

  return {
    id: _id,
    ...rest,
  };
};

export const serializeTransportLocation = (record) => {
  const normalizedRecord = baseSerialize(record);

  return {
    ...normalizedRecord,
    title: normalizedRecord.locationName,
    summary:
      normalizedRecord.pickupPoint ||
      [normalizedRecord.area, normalizedRecord.city].filter(Boolean).join(", "),
  };
};

export const serializeTransportVehicle = (record) => {
  const normalizedRecord = baseSerialize(record);

  return {
    ...normalizedRecord,
    title: normalizedRecord.vehicleName,
    summary: `${normalizedRecord.registrationNumber} | ${normalizedRecord.capacity || 0} seats`,
  };
};

export const serializeTransportDriver = (record) => {
  const normalizedRecord = baseSerialize(record);

  return {
    ...normalizedRecord,
    title: normalizedRecord.fullName,
    summary: `${normalizedRecord.phoneNumber} | ${normalizedRecord.licenseNumber}`,
  };
};

export const serializeTransportRoute = (record) => {
  const normalizedRecord = baseSerialize(record);

  return {
    ...normalizedRecord,
    title: normalizedRecord.routeName,
    summary: `${normalizedRecord.startLocationName || "Start"} -> ${normalizedRecord.endLocationName || "End"}`,
  };
};

export const serializeStudentTransportAssignment = (record) => {
  const normalizedRecord = baseSerialize(record);

  return {
    ...normalizedRecord,
    title: normalizedRecord.studentSnapshot?.fullName ?? "Transport Assignment",
    summary: `${normalizedRecord.routeSnapshot?.routeName ?? "Route"} | ${normalizedRecord.transportFee?.amount ?? 0}`,
  };
};
