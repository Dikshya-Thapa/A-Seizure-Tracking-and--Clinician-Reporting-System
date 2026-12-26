const CareRelationship = require("../models/CareRelationship");

// True when the user has accepted access to the patient
const hasPatientAccess = async (userId, patientId) => {
  const link = await CareRelationship.exists({
    patient: patientId,
    user: userId,
    status: "accepted",
  });
  return Boolean(link);
};

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

// Day key sent by the client (its local date), or the server date as a fallback
const dayKeyFrom = (value) =>
  typeof value === "string" && DAY_RE.test(value) ? value : new Date().toISOString().slice(0, 10);

module.exports = { hasPatientAccess, dayKeyFrom, DAY_RE, TIME_RE };