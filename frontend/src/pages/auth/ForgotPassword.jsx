import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import FormField from "../../components/common/FormField";
import ErrorMessage from "../../components/common/ErrorMessage";
import { requestPasswordReset, resetPassword } from "../../api/auth";

// Shared forgot-password flow for student/faculty logins (admin doesn't
// get this — see the parent task). `role` controls which backend
// endpoints and which login page this flow is for.
export default function ForgotPassword({ role, loginPath, title }) {
  const navigate = useNavigate();
  const [step, setStep] = useState("request"); // "request" | "reset"
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onRequest = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await requestPasswordReset(role, email);
      setInfo(data.message || "If that email is registered, a code has been sent.");
      setStep("reset");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const onReset = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(role, { email, otp, newPassword });
      navigate(loginPath, {
        state: { resetSuccess: true },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title={title}
      subtitle={
        step === "request"
          ? "Enter your account email and we'll send you a one-time code."
          : "Enter the code we emailed you, along with a new password."
      }
    >
      {step === "request" ? (
        <form onSubmit={onRequest} className="space-y-4">
          <ErrorMessage message={error} />
          <FormField
            label="Email"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {submitting ? "Sending code..." : "Send reset code"}
          </button>
        </form>
      ) : (
        <form onSubmit={onReset} className="space-y-4">
          {info && (
            <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-800">{info}</p>
          )}
          <ErrorMessage message={error} />
          <FormField
            label="6-digit code"
            name="otp"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="123456"
            required
          />
          <FormField
            label="New password"
            type="password"
            name="newPassword"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <FormField
            label="Confirm new password"
            type="password"
            name="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {submitting ? "Resetting..." : "Reset password"}
          </button>
          <button
            type="button"
            onClick={() => {
              setStep("request");
              setError("");
              setInfo("");
            }}
            className="w-full text-center text-xs font-medium text-slate-500 hover:underline"
          >
            Didn't get a code? Try again
          </button>
        </form>
      )}

      <p className="mt-4 text-center text-sm text-slate-500">
        Remembered your password?{" "}
        <Link to={loginPath} className="text-blue-800 hover:underline">
          Back to login
        </Link>
      </p>
    </AuthLayout>
  );
}
