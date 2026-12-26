import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { requestOtp, verifyOtp, loginWithPassword } from "../api/auth";
import { homeFor } from "../utils/roleHome";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";
import PasswordInput from "../components/PasswordInput";
import AuthLayout from "../layouts/AuthLayout";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [method, setMethod] = useState("password"); // "password" | "code"
  const [step, setStep] = useState("email"); // email code flow: "email" | "otp"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  const fail = (err, fallback) =>
    setMessage({ type: "error", text: err.response?.data?.message || fallback });

  const switchMethod = (m) => {
    setMethod(m);
    setStep("email");
    setOtp("");
    setMessage(null);
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      const data = await loginWithPassword(email.trim(), password);
      login(data.token, data.user);
      navigate(homeFor(data.user.role), { replace: true });
    } catch (err) {
      fail(err, "Could not log in. Check your details and connection.");
      setBusy(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      await requestOtp(email.trim());
      setStep("otp");
      setMessage({ type: "success", text: "OTP sent to your email" });
    } catch (err) {
      fail(err, "Could not send the code. Check your connection.");
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      const data = await verifyOtp(email.trim(), otp.trim());
      login(data.token, data.user);
      navigate(homeFor(data.user.role), { replace: true });
    } catch (err) {
      fail(err, "Could not verify the code. Check your connection.");
      setBusy(false);
    }
  };

  const tab = (m) =>
    `flex-1 cursor-pointer rounded-md border-0 px-3 py-2 text-sm font-medium ${
      method === m ? "bg-white text-brand-700 shadow-card" : "bg-transparent text-ink-muted"
    }`;

  return (
    <AuthLayout>
      <div className="ui-card p-7">
        <h1 className="m-0 text-xl font-semibold">Welcome back</h1>
        <p className="mb-0 mt-1 text-sm text-ink-muted">Log in to continue your care records.</p>

        <div className="mt-5 flex gap-1 rounded-lg bg-brand-50 p-1" role="tablist" aria-label="Log in method">
          <button type="button" role="tab" aria-selected={method === "password"} className={tab("password")} onClick={() => switchMethod("password")}>Password</button>
          <button type="button" role="tab" aria-selected={method === "code"} className={tab("code")} onClick={() => switchMethod("code")}>Email code</button>
        </div>

        {method === "password" && (
          <form onSubmit={handlePassword} className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="email">Email address</label>
              <input id="email" type="email" className="input" placeholder="you@example.com" value={email}
                onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <p className="mb-0 mt-2 text-right text-sm"><Link to="/forgot-password" className="font-medium text-brand-700">Forgot password?</Link></p>
            </div>
            <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? "Logging in..." : "Log in"}</button>
            {message && <Message type={message.type}>{message.text}</Message>}
          </form>
        )}

        {method === "code" && step === "email" && (
          <form onSubmit={handleSendOtp} className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="email">Email address</label>
              <input id="email" type="email" className="input" placeholder="you@example.com" value={email}
                onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
              <p className="hint">We will send a 6-digit code to this email.</p>
            </div>
            <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? "Sending..." : "Send verification code"}</button>
            {message && <Message type={message.type}>{message.text}</Message>}
          </form>
        )}

        {method === "code" && step === "otp" && (
          <form onSubmit={handleVerify} className="mt-5 space-y-4">
            <p className="m-0 text-sm text-ink-muted">Enter the 6-digit code sent to <strong>{email}</strong></p>
            <div>
              <label className="label" htmlFor="otp">Verification code</label>
              <input id="otp" className="input otp-input tracking-widest" placeholder="123456" value={otp}
                onChange={(e) => setOtp(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} required />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? "Verifying..." : "Verify and log in"}</button>
            <button type="button" className="btn-secondary w-full" onClick={() => switchMethod("code")}>Change email</button>
            {message && <Message type={message.type}>{message.text}</Message>}
          </form>
        )}

        <p className="mb-0 mt-6 text-center text-sm text-ink-muted">
          New here? <Link to="/register" className="font-medium text-brand-700">Create an account</Link>
        </p>
      </div>
    </AuthLayout>
  );
}