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
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
} from "../../api/announcements";
import { getMyCourses } from "../../api/courses";
import { useToast } from "../../components/common/Toast";
import { RoleBadge, DevoteeIcon } from "../../components/common/AnnouncementMeta";
import { AvatarBadge } from "../../components/common/AvatarCatalog";

export default function FacultyAnnouncements() {
  const { showToast } = useToast();
  const [announcements, setAnnouncements] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", body: "", course: "" });
  const [submitting, setSubmitting] = useState(false);

  const load = () =>
    Promise.all([getAnnouncements(), getMyCourses()])
      .then(([announcementsData, coursesData]) => {
        setAnnouncements(announcementsData.announcements);
        setCourses(coursesData.courses);
        setForm((f) => (f.course ? f : { ...f, course: coursesData.courses[0]?._id ?? "" }));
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
      setError("Please choose which course this announcement is for");
      return;
    }
    setSubmitting(true);
    try {
      await createAnnouncement(form);
      setForm((f) => ({ title: "", body: "", course: f.course }));
      setShowForm(false);
      showToast("Announcement published");
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const onDelete = async (id) => {
    try {
      await deleteAnnouncement(id);
      setAnnouncements((prev) => prev.filter((a) => a._id !== id));
      showToast("Announcement deleted");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  if (!loading && courses.length === 0) {
    return (
      <DashboardLayout title="Faculty" items={facultySidebarItems}>
        <PageHeader title="Announcements" />
        <EmptyState
          title="You don't have a course yet"
          description="Create a course first, then come back here to post announcements for it."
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
        title="Announcements"
        action={
          <button
            onClick={() => setShowForm((s) => !s)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            {showForm ? "Cancel" : "+ New Announcement"}
          </button>
        }
      />

      {showForm && (
        <form
          onSubmit={onSubmit}
          className="mb-6 space-y-4 rounded-xl border border-slate-200 bg-white p-5"
        >
          <ErrorMessage message={error} />
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Course</span>
            <select
              name="course"
              value={form.course}
              onChange={onChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <FormField label="Title" name="title" value={form.title} onChange={onChange} required />
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Body</span>
            <textarea
              name="body"
              value={form.body}
              onChange={onChange}
              required
              rows={4}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? "Publishing..." : "Publish"}
          </button>
        </form>
      )}

      {loading ? (
        <Loader />
      ) : announcements.length === 0 ? (
        <EmptyState
          title="No announcements yet"
          description="Announcements you publish will be visible to all students."
        />
      ) : (
        <ul className="space-y-2">
          {announcements.map((a) => (
            <li
              key={a._id}
              className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-slate-800">{a.title}</p>
                  <p className="mt-1 text-slate-500">{a.body}</p>
                </div>
                <button
                  onClick={() => onDelete(a._id)}
                  className="shrink-0 font-medium text-red-600 hover:underline"
                >
                  Delete
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <AvatarBadge avatar={a.createdBy?.avatar} role={a.createdBy?.role} size="h-6 w-6" />
                <RoleBadge role={a.createdBy?.role} />
                {a.createdBy?.name && (
                  <span className="text-xs text-slate-400">
                    {a.createdBy.name}
                  </span>
                )}
                {a.course?.name ? (
                  <span className="text-xs text-slate-400">· {a.course.name}</span>
                ) : (
                  <span className="text-xs font-medium text-amber-600">· Bootcamp-wide</span>
                )}
                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-indigo-700">
                  <DevoteeIcon className="h-3.5 w-3.5" />
                  For Students
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardLayout>
  );
}
