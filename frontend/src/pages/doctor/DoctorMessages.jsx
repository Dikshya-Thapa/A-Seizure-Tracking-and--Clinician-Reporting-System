import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Plus, Send } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import DemoNotice from "../../components/DemoNotice";
import { useLoad } from "../../hooks/useLoad";
import { getConversations, getPatients, sendReply, startConversation } from "../../api/doctor";

const time = (d) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function DoctorMessages() {
  const [data, reload] = useLoad(async () => ({ convos: await getConversations(), patients: await getPatients() }));
  const [activeId, setActiveId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [to, setTo] = useState("");
  const [text, setText] = useState("");
  const endRef = useRef(null);

  const convos = data?.convos || [];
  const patients = data?.patients || [];
  const active = convos.find((c) => c.id === activeId);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [active?.messages.length, activeId]);

  async function create(e) {
    e.preventDefault();
    const p = patients.find((x) => x.id === to);
    const c = await startConversation(p, text.trim());
    setTo(""); setText(""); setCreating(false); reload(); setActiveId(c.id);
  }
  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    await sendReply(activeId, text.trim());
    setText(""); reload();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <PageHeader title="Messages" subtitle="Reply to your patients."
        action={<button className="btn-primary px-3 py-2 text-xs" onClick={() => { setCreating(true); setActiveId(null); setText(""); }}><Plus size={14} /> New message</button>} />
      <DemoNotice onChange={() => { setActiveId(null); reload(); }} />
      <p className="m-0 text-xs text-ink-muted">Messages are not for emergencies. Patients are advised to use Emergency mode or call their local emergency number.</p>

      <div className="grid gap-4 md:grid-cols-[18rem_1fr]">
        <aside className={`ui-card p-2 ${active || creating ? "hidden md:block" : ""}`}>
          {convos.length === 0 ? <p className="m-0 p-3 text-sm text-ink-muted">No conversations yet.</p> : (
            <ul className="m-0 list-none p-0">{convos.map((c) => {
              const last = c.messages[c.messages.length - 1];
              return (
                <li key={c.id}>
                  <button className={`w-full rounded-lg border-0 p-3 text-left ${c.id === activeId ? "bg-brand-100" : "bg-transparent hover:bg-brand-50"}`} onClick={() => { setActiveId(c.id); setCreating(false); setText(""); }}>
                    <span className="block text-sm font-medium text-ink">{c.with}</span>
                    <span className="block truncate text-xs text-ink-muted">{last.from === "me" ? "You: " : ""}{last.text}</span>
                  </button>
                </li>);
            })}</ul>
          )}
        </aside>

        <section className={`ui-card flex min-h-[22rem] flex-col ${!active && !creating ? "hidden md:flex" : ""}`}>
          {creating && (
            <form onSubmit={create} className="space-y-4">
              <h2 className="m-0 text-base font-semibold">New message</h2>
              <div><label className="label" htmlFor="dto">Patient</label>
                <select id="dto" className="input" required value={to} onChange={(e) => setTo(e.target.value)}>
                  <option value="">Choose a patient</option>{patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
              <div><label className="label" htmlFor="dtext">Message</label>
                <textarea id="dtext" className="input min-h-[8rem]" required value={text} onChange={(e) => setText(e.target.value)} /></div>
              <div className="flex justify-end gap-2">
                <button type="button" className="btn-secondary" onClick={() => setCreating(false)}>Cancel</button>
                <button className="btn-primary" disabled={!to || !text.trim()}><Send size={15} /> Send</button>
              </div>
            </form>
          )}
          {active && (
            <>
              <div className="mb-3 flex items-center gap-2 border-0 border-b border-solid border-line pb-3">
                <button className="btn-secondary px-2 md:hidden" onClick={() => setActiveId(null)} aria-label="Back to conversations"><ArrowLeft size={16} /></button>
                <h2 className="m-0 text-base font-semibold">{active.with}</h2>
              </div>
              <ul className="m-0 flex-1 list-none space-y-2 overflow-y-auto p-0">
                {active.messages.map((m) => (
                  <li key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] rounded-xl px-3.5 py-2 text-sm ${m.from === "me" ? "bg-brand-600 text-white" : "bg-brand-50 text-ink"}`}>
                      <p className="m-0 whitespace-pre-wrap break-words">{m.text}</p>
                      <p className="mb-0 mt-1 text-[11px] opacity-80">{time(m.at)}</p>
                    </div>
                  </li>))}
                <li ref={endRef} />
              </ul>
              <form onSubmit={send} className="mt-3 flex gap-2">
                <label className="sr-only" htmlFor="dreply">Reply</label>
                <input id="dreply" className="input" placeholder="Write a reply" value={text} onChange={(e) => setText(e.target.value)} />
                <button className="btn-primary" disabled={!text.trim()} aria-label="Send"><Send size={15} /></button>
              </form>
            </>
          )}
          {!active && !creating && <p className="m-auto text-sm text-ink-muted">Select a conversation or start a new message.</p>}
        </section>
      </div>
    </div>
  );
}