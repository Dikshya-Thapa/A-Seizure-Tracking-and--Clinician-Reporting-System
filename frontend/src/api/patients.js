import client from "./client";

export const createPatient = async (data) =>
  (await client.post("/patients", data)).data;

export const getPatients = async () => (await client.get("/patients")).data;

export const invitePatientAccess = async (patientId, email) =>
  (await client.post(`/patients/${patientId}/invite`, { email })).data;

export const getInvitations = async () =>
  (await client.get("/patients/invitations")).data;

export const acceptInvitation = async (id) =>
  (await client.post(`/patients/invitations/${id}/accept`)).data;

export const declineInvitation = async (id) =>
  (await client.post(`/patients/invitations/${id}/decline`)).data;