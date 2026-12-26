import client from "./client";

// Same shape the page already uses. Messages from a doctor are "them", all others "me".
const toMessage = (m) => ({
  id: m._id,
  from: m.sender?.role === "doctor" ? "them" : "me",
  text: m.body,
  at: m.createdAt,
});

const loadMessages = async (conversationId) => {
  const { data } = await client.get(`/messages/conversations/${conversationId}/messages`);
  return data.messages.map(toMessage);
};

export const getConversations = async (patientId) => {
  const { data } = await client.get("/messages/conversations", { params: { patient: patientId } });
  return Promise.all(
    data.conversations.map(async (c) => ({
      id: c._id,
      with: c.doctor?.name || "Doctor",
      messages: await loadMessages(c._id),
    }))
  );
};

// with is the doctor's id (from getDoctors)
export const startConversation = async (patientId, { with: doctor, text }) => {
  const { data } = await client.post("/messages/conversations", { patient: patientId, doctor });
  await client.post(`/messages/conversations/${data.conversation._id}/messages`, { body: text });
  return { id: data.conversation._id, messages: await loadMessages(data.conversation._id) };
};

export const sendMessage = async (patientId, conversationId, text) => {
  await client.post(`/messages/conversations/${conversationId}/messages`, { body: text });
};