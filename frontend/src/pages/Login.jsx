import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { requestOtp, verifyOtp } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setMessage(null);
    setBusy(true);
    try {
      await requestOtp(email.trim());
      setStep("otp");
      setMessage({ type: "success", text: "OTP sent to your email" });
    } catch (err) {
      setMessage({
        type: "error",
        text:
          err.response?.data?.message ||
          "Could not send the code. Check your connection.",
      });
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
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setMessage({
        type: "error",
        text:
          err.response?.data?.message ||
          "Could not verify the code. Check your connection.",
      });
      setBusy(false);
    }
  };

  const changeEmail = () => {
    setStep("email");
    setOtp("");
    setMessage(null);
  };

  return (
    <div>
      <h1>Log in</h1>

      {step === "email" ? (
        <form onSubmit={handleSendOtp}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <button type="submit" disabled={busy}>
            {busy ? "Sending..." : "Send OTP"}
          </button>

          <p className="muted">
            We will send a 6-digit code to your email. No password needed.
          </p>

          {message && <Message type={message.type}>{message.text}</Message>}
        </form>
      ) : (
        <>
          <p className="muted">
            Enter the 6-digit code sent to <strong>{email}</strong>
          </p>

          <form onSubmit={handleVerify}>
            <label>
              OTP
              <input
                className="otp-input"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
              />
            </label>

            <button type="submit" disabled={busy}>
              {busy ? "Verifying..." : "Verify"}
            </button>
            <button type="button" onClick={changeEmail}>
              Change email
            </button>

            {message && <Message type={message.type}>{message.text}</Message>}
          </form>
        </>
      )}
    </div>
  );
}