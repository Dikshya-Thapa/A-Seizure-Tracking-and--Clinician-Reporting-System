import client from "./client";

// Same shape the page already uses. "requested" and "confirmed" both show as "booked".
const toAppointment = (a) => ({
  id: a._id,
  doctor: a.doctor?.name || "Doctor",
  doctorId: a.doctor?._id,
  type: a.mode, // "video" | "in_person"
  startsAt: a.startsAt,
  reason: a.reason,
  status: ["requested", "confirmed"].includes(a.status) ? "booked" : a.status,
  confirmed: a.status === "confirmed",
  room: a.videoRoom || null,
});

export const getAppointments = async (patientId) => {
  const { data } = await client.get("/appointments", { params: { patient: patientId } });
  return data.appointments.map(toAppointment);
};

// doctor is the doctor's id (from getDoctors)
export const createAppointment = async (patientId, { doctor, type, startsAt, reason }) => {
  const { data } = await client.post("/appointments", {
    patient: patientId,
    doctor,
    mode: type === "video" ? "video" : "in_person",
    startsAt,
    reason,
  });
  return toAppointment(data.appointment);
};

export const cancelAppointment = async (patientId, id) => {
  await client.patch(`/appointments/${id}/status`, { status: "cancelled" });
};