import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? "Logging in..." : "Log in"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        Not registered yet?{" "}
        <Link to="/faculty/register" className="text-indigo-600 hover:underline">
          Apply for a faculty account
        </Link>
      </p>
    </AuthLayout>
  );
}
