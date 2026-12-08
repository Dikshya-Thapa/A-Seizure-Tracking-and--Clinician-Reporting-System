import client from "./client";

export const createPatient = async (data) =>
  (await client.post("/patients", data)).data;

export const getPatients = async () => (await client.get("/patients")).data;