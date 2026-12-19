import client from "../api/client";

// Backend: userController.updateProfile. Change the path here if your route differs.
export const updateProfile = async (data) => {
  const res = await client.put("/users/profile", data);
  return res.data;
};