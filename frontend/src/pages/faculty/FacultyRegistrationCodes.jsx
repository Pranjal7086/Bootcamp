import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import FormField from "../../components/common/FormField";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";
import {
  getRegistrationCodes,
  createRegistrationCode,
  updateRegistrationCode,
} from "../../api/registrationCodes";
import { getMyCourses } from "../../api/courses";
import { useToast } from "../../components/common/Toast";

export default function FacultyRegistrationCodes() {
  const { showToast } = useToast();
  const [codes, setCodes] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: "", maxUses: "", course: "" });
  const [submitting, setSubmitting] = useState(false);

  const load = () =>
    Promise.all([getRegistrationCodes(), getMyCourses()])
      .then(([codesData, coursesData]) => {
        setCodes(codesData.codes);
        setCourses(coursesData.courses);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.course) {
      setError("Please choose which of your courses this code is for");
      return;
    }
    setSubmitting(true);
    try {
      await createRegistrationCode({
        code: form.code,
        maxUses: form.maxUses ? Number(form.maxUses) : null,
        course: form.course,
      });
      setForm({ code: "", maxUses: "", course: "" });
      setShowForm(false);
      showToast("Registration code created");
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (code) => {
    try {
      const data = await updateRegistrationCode(code._id, { isActive: !code.isActive });
      setCodes((prev) => prev.map((c) => (c._id === code._id ? data.code : c)));
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  if (!loading && courses.length === 0) {
    return (
      <DashboardLayout title="Faculty" items={facultySidebarItems}>
        <PageHeader
          title="Registration Codes"
          description="Create a code so students can register into one of your courses."
        />
        <EmptyState
          title="You don't have a course yet"
          description="Create a course first, then come back here to generate a registration code for it."
          action={
            <Link
              to="/faculty/courses"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Go to My Courses
            </Link>
          }
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Faculty" items={facultySidebarItems}>
      <PageHeader
        title="Registration Codes"
        description="Codes let students register directly into one of your courses."
        action={
          <button
            onClick={() => setShowForm((s) => !s)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            {showForm ? "Cancel" : "+ New Code"}
          </button>
        }
      />

      {showForm && (
        <form
          onSubmit={onSubmit}
          className="mb-6 space-y-4 rounded-xl border border-slate-200 bg-white p-5"
        >
          <ErrorMessage message={error} />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Code"
              name="code"
              value={form.code}
              onChange={onChange}
              placeholder="BATCH-A-2026"
              required
            />
            <FormField
              label="Max uses (optional)"
              name="maxUses"
              type="number"
              min="1"
              value={form.maxUses}
              onChange={onChange}
              placeholder="Unlimited"
            />
          </div>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Course</span>
            <select
              name="course"
              value={form.course}
              onChange={onChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              <option value="">Select one of your courses...</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create code"}
          </button>
        </form>
      )}

      {loading ? (
        <Loader />
      ) : codes.length === 0 ? (
        <EmptyState
          title="No registration codes yet"
          description="Create a code to let students register into one of your courses."
        />
      ) : (
        <ul className="space-y-2">
          {codes.map((c) => (
            <li
              key={c._id}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <div>
                <p className="font-mono font-medium text-slate-800">{c.code}</p>
                <p className="text-xs text-slate-400">
                  {c.usesCount} used{c.maxUses ? ` / ${c.maxUses} max` : " (unlimited)"}
                  {c.course?.name ? ` · ${c.course.name}` : ""}
                </p>
              </div>
              <button
                onClick={() => toggleActive(c)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                  c.isActive
                    ? "border border-slate-300 text-slate-700 hover:bg-slate-50"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                {c.isActive ? "Deactivate" : "Activate"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </DashboardLayout>
  );
}
