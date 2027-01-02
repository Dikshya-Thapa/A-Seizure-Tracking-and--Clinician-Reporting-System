import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Heart, Stethoscope } from "lucide-react";
import { registerUser, requestOtp, verifyOtp } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";
import PasswordInput from "../components/PasswordInput";
import Stepper from "../components/Stepper";
import AuthLayout from "../layouts/AuthLayout";

const STEPS = ["Account", "Role", "Consent", "Verify"];
const ROLES = [
  { id: "patient", label: "Patient", text: "I track my own seizures", icon: User },
  { id: "caregiver", label: "Caregiver", text: "I support someone else", icon: Heart },
  { id: "doctor", label: "Doctor", text: "I apply for a doctor account. An administrator verifies my documents", icon: Stethoscope },
];

const rules = (pw) => [
  { ok: pw.length >= 8, text: "At least 8 characters" },
  { ok: /[A-Za-z]/.test(pw), text: "Contains a letter" },
  { ok: /\d/.test(pw), text: "Contains a number" },
];

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [otp, setOtp] = useState("");
  const [f, setF] = useState({ name: "", email: "", password: "", confirm: "", role: "patient", consent: false });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const pwRules = rules(f.password);
  const canNext = [
    f.name.trim() && /\S+@\S+\.\S+/.test(f.email) && pwRules.every((r) => r.ok) && f.password === f.confirm,
    f.role === "patient" || f.role === "caregiver" || f.role === "doctor",
    f.consent,
    otp.trim().length === 6,
  ][step];

  const fail = (err, fallback) => setMessage({ type: "error", text: err.response?.data?.message || fallback });

  async function next(e) {
    e.preventDefault();
    setMessage(null);

    if (step < 2) return setStep(step + 1);

    if (step === 2) {
      // Create the account, then email a code to confirm the address.
      // A doctor starts as a patient account and becomes a doctor after an administrator approves the application.
      setBusy(true);
      try {
        await registerUser({
          name: f.name.trim(),
          email: f.email.trim(),
          password: f.password,
          role: f.role === "doctor" ? "patient" : f.role,
        });
        await requestOtp(f.email.trim());
        setStep(3);
        setMessage({ type: "success", text: `A 6-digit code was sent to ${f.email.trim()}` });
      } catch (err) {
        fail(err, "Could not create the account. Check your connection.");
      } finally {
        setBusy(false);
      }
      return;
    }

    setBusy(true);
    try {
      // fromRegister tells the backend to keep the password set during registration
      const data = await verifyOtp(f.email.trim(), otp.trim(), { fromRegister: true });
      login(data.token, data.user);
      navigate(f.role === "doctor" ? "/app/apply-doctor" : "/app", { replace: true });
    } catch (err) {
      fail(err, "That code is not valid.");
      setBusy(false);
    }
  }

  const label = ["Continue", "Continue", busy ? "Creating..." : "Create account", busy ? "Verifying..." : "Verify and finish"][step];

  return (
    <AuthLayout>
      <form onSubmit={next} className="ui-card space-y-5 p-7">
        <div>
          <h1 className="m-0 text-xl font-semibold">Create your account</h1>
          <p className="mb-0 mt-1 text-sm text-ink-muted">Track seizures for yourself or support someone you care for.</p>
        </div>
        <Stepper steps={STEPS} current={step} compact />
        <p className="m-0 text-xs font-medium text-brand-700">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>

        {step === 0 && (
          <div className="space-y-4">
            <div><label className="label" htmlFor="name">Full name</label>
              <input id="name" className="input" autoComplete="name" required value={f.name} onChange={set("name")} /></div>
            <div><label className="label" htmlFor="email">Email address</label>
              <input id="email" type="email" className="input" autoComplete="email" required value={f.email} onChange={set("email")} /></div>
            <div><label className="label" htmlFor="password">Password</label>
              <PasswordInput id="password" autoComplete="new-password" value={f.password} onChange={set("password")} />
              <ul className="m-0 mt-2 grid list-none gap-1 p-0 text-xs">
                {pwRules.map((r) => (
                  <li key={r.text} className={r.ok ? "text-success-600" : "text-ink-muted"}>{r.ok ? "\u2713" : "\u2022"} {r.text}</li>
                ))}
              </ul></div>
            <div><label className="label" htmlFor="confirm">Confirm password</label>
              <PasswordInput id="confirm" autoComplete="new-password" value={f.confirm} onChange={set("confirm")} />
              {f.confirm && f.password !== f.confirm && <p className="hint text-danger-600">Passwords do not match.</p>}</div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <p className="m-0 text-sm font-medium">How will you use this system?</p>
            {ROLES.map(({ id, label: l, text, icon: Icon, disabled }) => (
              <label
                key={id}
                className={`flex flex-row items-center gap-3 rounded-lg border border-solid p-3 ${
                  disabled
                    ? "cursor-not-allowed border-line bg-surface opacity-60"
                    : `cursor-pointer ${f.role === id ? "border-brand-500 bg-brand-50" : "border-line"}`
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  className="sr-only"
                  disabled={disabled}
                  checked={f.role === id}
                  onChange={() => setF({ ...f, role: id })}
                />
                <Icon size={18} className="text-brand-600" />
                <span><span className="block text-sm font-medium">{l}</span><span className="text-xs text-ink-muted">{text}</span></span>
              </label>
            ))}
            {f.role === "doctor" && (
              <p className="m-0 text-xs text-ink-muted">
                After you verify your email you will upload your registration certificate, degree and ID. You get access to the doctor portal once an administrator approves them.
              </p>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="m-0 text-sm text-ink-muted">
              Your health information is only shared with doctors you authorise. You can revoke access at any time.
            </p>
            <label className="flex flex-row cursor-pointer items-start gap-2 text-sm font-normal">
              <input type="checkbox" className="mt-0.5 h-4 w-4 min-h-0 shrink-0 p-0" checked={f.consent} onChange={set("consent")} />
              I agree to the terms of use and privacy policy.
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-2">
            <label className="label" htmlFor="otp">Verification code</label>
            <input id="otp" className="input otp-input tracking-widest" inputMode="numeric" maxLength={6}
              autoComplete="one-time-code" placeholder="123456" value={otp} onChange={(e) => setOtp(e.target.value)} />
          </div>
        )}

        {message && <Message type={message.type}>{message.text}</Message>}

        <div className="flex gap-2">
          {step > 0 && step < 3 && <button type="button" className="btn-secondary" onClick={() => setStep(step - 1)}>Back</button>}
          <button type="submit" className="btn-primary flex-1" disabled={!canNext || busy}>{label}</button>
        </div>

        <p className="m-0 text-center text-sm text-ink-muted">
          Already have an account? <Link to="/login" className="font-medium text-brand-700">Log in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}