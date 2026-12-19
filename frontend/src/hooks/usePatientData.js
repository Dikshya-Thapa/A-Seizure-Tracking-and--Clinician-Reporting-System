// Thin wrapper so pages keep one import. The data lives in PatientContext.
export { usePatientContext as usePatientData, formatDuration, normalizeSeizure } from "../context/PatientContext";