import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import FormField from "../../components/common/FormField";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";
import { getMyCourses, createCourse, updateCourse } from "../../api/courses";
import { useToast } from "../../components/common/Toast";

export default function MyCourses() {
  const { showToast } = useToast();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [submitting, setSubmitting] = useState(false);

  const load = () =>
    getMyCourses()
      .then((data) => setCourses(data.courses))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await createCourse(form);
      setForm({ name: "", description: "" });
      setShowForm(false);
      showToast("Course created");
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (course) => {
    try {
      await updateCourse(course._id, { isActive: !course.isActive });
      showToast(course.isActive ? "Course deactivated" : "Course reactivated");
      load();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <DashboardLayout title="Faculty" items={facultySidebarItems}>
      <PageHeader
        title="My Courses"
        description="Run one or more courses in parallel — each gets its own materials, quizzes, announcements and registration codes."
        action={
          <button
            onClick={() => setShowForm((s) => !s)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            {showForm ? "Cancel" : "+ New Course"}
          </button>
        }
      />

      {showForm && (
        <form
          onSubmit={onSubmit}
          className="mb-6 space-y-4 rounded-xl border border-slate-200 bg-white p-5"
        >
          <ErrorMessage message={error} />
          <FormField
            label="Course name"
            name="name"
            value={form.name}
            onChange={onChange}
            placeholder="Spoken English — Batch A"
            required
          />
          <FormField
            label="Description (optional)"
            name="description"
            value={form.description}
            onChange={onChange}
            placeholder="e.g. weekday evening batch"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create course"}
          </button>
        </form>
      )}

      {loading ? (
        <Loader />
      ) : courses.length === 0 ? (
        <EmptyState
          title="No courses yet"
          description="Create your first course — you'll then be able to upload materials, build quizzes, post announcements, and generate registration codes for it."
        />
      ) : (
        <ul className="space-y-2">
          {courses.map((c) => (
            <li
              key={c._id}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-slate-800">
                  {c.name}
                  {!c.isActive && (
                    <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-slate-500">
                      Inactive
                    </span>
                  )}
                </p>
                {c.description && <p className="text-xs text-slate-500">{c.description}</p>}
                <p className="text-xs text-slate-400">{c.studentCount} student(s) enrolled</p>
              </div>
              <button
                onClick={() => toggleActive(c)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                  c.isActive
                    ? "border border-slate-300 text-slate-700 hover:bg-slate-50"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                {c.isActive ? "Deactivate" : "Reactivate"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </DashboardLayout>
  );
}
