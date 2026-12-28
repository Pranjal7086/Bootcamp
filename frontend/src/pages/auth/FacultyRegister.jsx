import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import FormField from "../../components/common/FormField";
import ErrorMessage from "../../components/common/ErrorMessage";
import { registerFaculty } from "../../api/auth";

export default function FacultyRegister() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      // Faculty accounts are NOT logged in immediately: the admin must
      // approve them first (isApproved: false on creation — Phase 3).
      await registerFaculty(form);
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <AuthLayout title="Registration submitted">
        <p className="text-sm text-slate-600">
          Thanks, {form.name.split(" ")[0] || "there"}! Your faculty account
          request has been sent to the admin for approval. You'll be able to
          log in once it's approved.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block text-sm text-indigo-600 hover:underline"
        >
          Back to home
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Faculty Registration"
      subtitle="Your account will be reviewed and approved by the admin before you can log in."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <ErrorMessage message={error} />
        <FormField
          label="Full name"
          name="name"
          value={form.name}
          onChange={onChange}
          required
        />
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
          minLength={8}
        />
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit for approval"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        Already approved?{" "}
        <Link to="/faculty/login" className="text-indigo-600 hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
