import client from "./client";

export const createSeizure = async (data) =>
  (await client.post("/seizures", data)).data;

export const getSeizures = async (patientId) =>
  (await client.get("/seizures", { params: { patient: patientId } })).data;