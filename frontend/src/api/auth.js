import client from "./client";

export const requestOtp = async (email) =>
  (await client.post("/auth/request-otp", { email })).data;

export const verifyOtp = async (email, otp, extra = {}) =>
  (await client.post("/auth/verify-otp", { email, otp, ...extra })).data;

export const getMe = async () => (await client.get("/auth/me")).data;

export const registerUser = async ({ name, email, password, role }) =>
  (await client.post("/auth/register", { name, email, password, role })).data;

export const loginWithPassword = async (email, password) =>
  (await client.post("/auth/login", { email, password })).data;

export const resetPassword = async ({ email, otp, password }) =>
  (await client.post("/auth/reset-password", { email, otp, password })).data; // { token, user }