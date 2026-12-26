import client from "./client";

// Verified doctors a patient can book or message
export const getDoctors = async () => {
  const { data } = await client.get("/messages/doctors");
  return data.doctors.map((d) => ({ id: d._id, name: d.name || "Doctor" }));
};