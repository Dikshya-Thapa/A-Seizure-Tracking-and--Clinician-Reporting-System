import { readJson, writeJson, newId } from "../utils/localStore";

// Demo data for the doctor and admin pages. It lives on this device only and is
// replaced by real API calls once the backend for these modules exists.
export const KEYS = {
  flag: "epibridge:demo:loaded",
  patients: "epibridge:doctor:patients",
  appointments: "epibridge:doctor:appointments",
  availability: "epibridge:doctor:availability",
  profile: "epibridge:doctor:profile",
  messages: "epibridge:doctor:messages",
  applications: "epibridge:admin:applications",
  users: "epibridge:admin:users",
  audit: "epibridge:admin:audit",
};

export const hasDemo = () => readJson(KEYS.flag, false);

// Small seeded random generator so the demo data looks the same every time
function rng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TYPES = [
  ["Focal", 60, 180], ["Generalised tonic-clonic", 60, 240], ["Absence", 5, 30], ["Myoclonic", 3, 20],
];
const TRIGGERS = ["Missed medication", "Poor sleep", "Stress", "Illness", "Alcohol"];
const RECOVERY = ["Recovered quickly", "Confused", "Very tired", "Headache"];
const DAY = 86400000;

function makeSeizures(seed, count) {
  const r = rng(seed);
  const list = [];
  for (let i = 0; i < count; i++) {
    const [type, lo, hi] = TYPES[Math.floor(r() * TYPES.length)];
    const d = new Date(Date.now() - r() * 180 * DAY);
    d.setHours(Math.floor(r() * 24), Math.floor(r() * 60), 0, 0);
    list.push({
      id: newId(), date: d.toISOString(), type,
      durationSeconds: Math.round(lo + r() * (hi - lo)),
      triggers: TRIGGERS.filter(() => r() < 0.22),
      recovery: RECOVERY[Math.floor(r() * RECOVERY.length)],
    });
  }
  return list.sort((a, b) => b.date.localeCompare(a.date));
}

const at = (days, hour, min = 0) => { const d = new Date(Date.now() + days * DAY); d.setHours(hour, min, 0, 0); return d.toISOString(); };

export function seedDemo() {
  const patients = [
    { id: "p1", name: "Sita Rai", age: 27, seizures: makeSeizures(11, 24) },
    { id: "p2", name: "Binod Karki", age: 41, seizures: makeSeizures(22, 9) },
    { id: "p3", name: "Maya Tamang", age: 9, seizures: makeSeizures(33, 14) },
    { id: "p4", name: "Rohan Shrestha", age: 16, seizures: makeSeizures(44, 5) },
  ];
  writeJson(KEYS.patients, patients);

  const room = () => `EpiBridge-${newId().replace(/-/g, "")}`;
  writeJson(KEYS.appointments, [
    { id: newId(), patientId: "p1", patientName: "Sita Rai", startsAt: at(1, 10), type: "video", reason: "Review of recent seizures", status: "requested", room: room() },
    { id: newId(), patientId: "p3", patientName: "Maya Tamang", startsAt: at(2, 14, 30), type: "in_person", reason: "Medication review", status: "requested", room: null },
    { id: newId(), patientId: "p2", patientName: "Binod Karki", startsAt: at(3, 11), type: "video", reason: "Follow-up", status: "confirmed", room: room() },
    { id: newId(), patientId: "p4", patientName: "Rohan Shrestha", startsAt: at(5, 9, 30), type: "in_person", reason: "First visit", status: "confirmed", room: null },
    { id: newId(), patientId: "p1", patientName: "Sita Rai", startsAt: at(-12, 10), type: "video", reason: "Follow-up", status: "completed", room: null },
    { id: newId(), patientId: "p2", patientName: "Binod Karki", startsAt: at(-30, 15), type: "in_person", reason: "Medication review", status: "completed", room: null },
  ]);

  writeJson(KEYS.messages, [
    { id: newId(), with: "Sita Rai", patientId: "p1", messages: [
      { id: newId(), from: "them", text: "Good morning doctor. I had two seizures this week, both in the evening. Should I change anything?", at: at(-1, 8, 15) },
    ] },
    { id: newId(), with: "Binod Karki", patientId: "p2", messages: [
      { id: newId(), from: "them", text: "Can I move my appointment to the afternoon?", at: at(-3, 17) },
      { id: newId(), from: "me", text: "Yes, the afternoon is possible. I will confirm the time shortly.", at: at(-3, 18) },
    ] },
  ]);

  writeJson(KEYS.applications, [
    { id: newId(), name: "Dr. Anil Sharma", email: "anil.sharma@example.com", registrationNo: "NMC-12345", specialty: "Neurology", clinic: "Kathmandu Neuro Clinic", submittedAt: at(-1, 9), status: "pending" },
    { id: newId(), name: "Dr. Prativa Joshi", email: "prativa.joshi@example.com", registrationNo: "NMC-23456", specialty: "Paediatric neurology", clinic: "Lalitpur Child Health Centre", submittedAt: at(-2, 14), status: "pending" },
    { id: newId(), name: "Dr. Sunil Thapa", email: "sunil.thapa@example.com", registrationNo: "NMC-34567", specialty: "General medicine", clinic: "Pokhara Community Hospital", submittedAt: at(-3, 11), status: "pending" },
    { id: newId(), name: "Dr. Kamala Basnet", email: "kamala.basnet@example.com", registrationNo: "NMC-45678", specialty: "Neurology", clinic: "Bhaktapur Hospital", submittedAt: at(-9, 10), status: "approved", reviewedAt: at(-8, 10), reviewedBy: "Admin" },
    { id: newId(), name: "Dr. Ramesh Gautam", email: "ramesh.gautam@example.com", registrationNo: "NMC-00000", specialty: "Neurology", clinic: "Unknown", submittedAt: at(-10, 10), status: "rejected", reason: "Registration number could not be matched.", reviewedAt: at(-9, 12), reviewedBy: "Admin" },
  ]);

  writeJson(KEYS.users, [
    { id: newId(), name: "Sita Rai", email: "sita.rai@example.com", role: "patient", status: "active", joinedAt: at(-60, 9) },
    { id: newId(), name: "Binod Karki", email: "binod.karki@example.com", role: "patient", status: "active", joinedAt: at(-48, 9) },
    { id: newId(), name: "Maya Tamang", email: "maya.parent@example.com", role: "caregiver", status: "active", joinedAt: at(-40, 9) },
    { id: newId(), name: "Rohan Shrestha", email: "rohan.s@example.com", role: "patient", status: "active", joinedAt: at(-21, 9) },
    { id: newId(), name: "Dr. Kamala Basnet", email: "kamala.basnet@example.com", role: "doctor", status: "active", joinedAt: at(-8, 10) },
    { id: newId(), name: "Gita Poudel", email: "gita.poudel@example.com", role: "caregiver", status: "suspended", joinedAt: at(-30, 9) },
    { id: newId(), name: "Admin", email: "admin@example.com", role: "admin", status: "active", joinedAt: at(-90, 9) },
  ]);
  writeJson(KEYS.audit, [
    { id: newId(), at: at(-8, 10), text: "Admin approved Dr. Kamala Basnet (NMC-45678)." },
    { id: newId(), at: at(-9, 12), text: "Admin rejected Dr. Ramesh Gautam: registration number could not be matched." },
  ]);
  writeJson(KEYS.flag, true);
}

export function clearDemo() {
  Object.values(KEYS).forEach((k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } });
}