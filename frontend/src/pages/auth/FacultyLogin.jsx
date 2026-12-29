import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import FormField from "../../components/common/FormField";
import ErrorMessage from "../../components/common/ErrorMessage";
import { loginFaculty } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";

export default function FacultyLogin() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await loginFaculty(form);
      setUser(data.user);
      navigate("/faculty/dashboard");
    } catch (err) {
      // Backend (Phase 3) returns a specific message when the account is
      // still pending admin approval — shown here as-is.
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Faculty Login">
      <form onSubmit={onSubmit} className="space-y-4">
        {location.state?.resetSuccess && (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            Password reset. You can log in with your new password.
          </p>
        )}
        <ErrorMessage message={error} />
        <FormField
          label="Email"
          type="email"
          name="email"
          value={form.email}
          onChange={onChange}
          required
        />
        <FormField
          label="Password"
          type="password"
          name="password"
          value={form.password}
          onChange={onChange}
          required
        />
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {submitting ? "Logging in..." : "Log in"}
        </button>
        <Link
          to="/faculty/forgot-password"
          className="block text-center text-xs font-medium text-slate-500 hover:underline"
        >
          Forgot password?
        </Link>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        Not registered yet?{" "}
        <Link to="/faculty/register" className="text-blue-800 hover:underline">
          Apply for a faculty account
        </Link>
      </p>
    </AuthLayout>
  );
}
