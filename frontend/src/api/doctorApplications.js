import client from "./client";

export const getMyApplication = async () => {
  const { data } = await client.get("/doctor-applications/mine");
  return data.application;
};

// formData holds registrationNo, specialty, clinic, phone and the 3 files
export const submitApplication = async (formData) => {
  const { data } = await client.post("/doctor-applications", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.application;
};