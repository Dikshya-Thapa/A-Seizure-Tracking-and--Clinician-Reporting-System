import client from "./client";

export const updateProfile = async (data) =>
  (await client.patch("/users/profile", data)).data;