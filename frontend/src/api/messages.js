import { readJson, writeJson, newId } from "../utils/localStore";

// Stored on this device for now. Keep these function names when the backend is ready.
const key = (patientId) => `epibridge:messages:${patientId}`;

export const getConversations = async (patientId) => readJson(key(patientId), []);

export const startConversation = async (patientId, { with: to, text }) => {
  const list = readJson(key(patientId), []);
  const convo = { id: newId(), with: to, messages: [{ id: newId(), from: "me", text, at: new Date().toISOString() }] };
  list.unshift(convo);
  writeJson(key(patientId), list);
  return convo;
};

export const sendMessage = async (patientId, conversationId, text) => {
  const list = readJson(key(patientId), []).map((c) =>
    c.id === conversationId ? { ...c, messages: [...c.messages, { id: newId(), from: "me", text, at: new Date().toISOString() }] } : c);
  writeJson(key(patientId), list);
};