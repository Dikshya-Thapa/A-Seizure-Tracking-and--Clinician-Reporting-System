import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { requestOtp, resetPassword } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";
import PasswordInput from "../components/PasswordInput";
import AuthLayout from "../layouts/AuthLayout";

const rules = (pw) => [
  { ok: pw.length >= 8, text: "At least 8 characters" },
  { ok: /[A-Za-z]/.test(pw), text: "Contains a letter" },
  { ok: /\d/.test(pw), text: "Contains a number" },
];

export default function ForgotPassword() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState("email"); // "email" | "reset"
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  const fail = (err, fallback) =>
    setMessage({ type: "error", text: err.response?.data?.message || fallback });

  const pwRules = rules(password);
  const canReset = otp.trim().length === 6 && pwRules.every((r) => r.ok) && password === confirm;

  async function sendCode(e) {
    e.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      await requestOtp(email.trim());
      setStep("reset");
      setMessage({ type: "success", text: `If an account exists, a 6-digit code was sent to ${email.trim()}` });
    } catch (err) {
      fail(err, "Could not send the code. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  async function reset(e) {
    e.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      const data = await resetPassword({ email: email.trim(), otp: otp.trim(), password });
      login(data.token, data.user);
      navigate("/app", { replace: true });
    } catch (err) {
      fail(err, "Could not reset the password. Check your connection.");
      setBusy(false);
    }
  }

  return (
    <AuthLayout>
      <div className="ui-card p-7">
        <h1 className="m-0 text-xl font-semibold">Reset your password</h1>
        <p className="mb-0 mt-1 text-sm text-ink-muted">
          {step === "email" ? "Enter your email and we will send a 6-digit code." : "Enter the code and choose a new password."}
        </p>

        {step === "email" && (
          <form onSubmit={sendCode} className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="email">Email address</label>
              <input id="email" type="email" className="input" placeholder="you@example.com" value={email}
                onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={busy || !email.trim()}>{busy ? "Sending..." : "Send code"}</button>
            {message && <Message type={message.type}>{message.text}</Message>}
          </form>
        )}

        {step === "reset" && (
          <form onSubmit={reset} className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="otp">Verification code</label>
              <input id="otp" className="input otp-input tracking-widest" placeholder="123456" value={otp}
                onChange={(e) => setOtp(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} required />
            </div>
            <div>
              <label className="label" htmlFor="new-password">New password</label>
              <PasswordInput id="new-password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <ul className="m-0 mt-2 grid list-none gap-1 p-0 text-xs">
                {pwRules.map((r) => (
                  <li key={r.text} className={r.ok ? "text-success-600" : "text-ink-muted"}>{r.ok ? "\u2713" : "\u2022"} {r.text}</li>
                ))}
              </ul>
            </div>
            <div>
              <label className="label" htmlFor="confirm-password">Confirm new password</label>
              <PasswordInput id="confirm-password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              {confirm && password !== confirm && <p className="hint text-danger-600">Passwords do not match.</p>}
            </div>
            <button type="submit" className="btn-primary w-full" disabled={busy || !canReset}>{busy ? "Saving..." : "Reset password and log in"}</button>
            <button type="button" className="btn-secondary w-full" onClick={() => { setStep("email"); setMessage(null); setOtp(""); }}>Change email</button>
            {message && <Message type={message.type}>{message.text}</Message>}
          </form>
        )}

        <p className="mb-0 mt-6 text-center text-sm text-ink-muted">
          Remembered it? <Link to="/login" className="font-medium text-brand-700">Back to log in</Link>
        </p>
      </div>
    </AuthLayout>
  );
}