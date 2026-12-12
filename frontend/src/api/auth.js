import client from "./client";

export const requestOtp = async (email) =>
  (await client.post("/auth/request-otp", { email })).data;

export const verifyOtp = async (email, otp) =>
  (await client.post("/auth/verify-otp", { email, otp })).data;

export const getMe = async () => (await client.get("/auth/me")).data;