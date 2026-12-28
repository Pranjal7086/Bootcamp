import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAnnouncements } from "../api/announcements";

// Static — the bootcamp itself runs physically on a fixed schedule; no
// backend model is needed for this.
const SCHEDULE = [
  { label: "Week 1", detail: "Orientation & fundamentals" },
  { label: "Week 2", detail: "Core concepts & hands-on labs" },
  { label: "Week 3", detail: "Project work" },
  { label: "Week 4", detail: "Assessments & demo day" },
];

export default function Home() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnnouncements()
      .then((data) => setAnnouncements(data.announcements.slice(0, 3)))
      .catch(() => setAnnouncements([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* Hero / welcome */}
      <section className="flex flex-col items-center gap-4 rounded-2xl bg-gradient-to-b from-indigo-50 to-white px-6 py-16 text-center">
        <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
          Student Portal
        </span>
        <h1 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
          Bootcamp Learning Management Platform
        </h1>
        <p className="max-w-xl text-slate-600">
          Your digital companion for the bootcamp — study material,
          announcements, and quizzes all in one place.
        </p>
        <div className="mt-2 flex gap-3">
          <Link
            to="/login"
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Student Login
          </Link>
          <Link
            to="/register"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Register
          </Link>
        </div>
      </section>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {/* Schedule */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Bootcamp Schedule
          </h2>
          <ol className="space-y-3">
            {SCHEDULE.map((item) => (
              <li key={item.label} className="flex items-start gap-3">
                <span className="mt-0.5 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                  {item.label}
                </span>
                <span className="text-sm text-slate-600">{item.detail}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Announcements preview */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Latest Announcements
            </h2>
          </div>
          {loading ? (
            <p className="text-sm text-slate-400">Loading...</p>
          ) : announcements.length === 0 ? (
            <p className="text-sm text-slate-400">No announcements yet.</p>
          ) : (
            <ul className="space-y-3">
              {announcements.map((a) => (
                <li
                  key={a._id}
                  className="rounded-lg border border-slate-100 bg-slate-50 px-4 py-3"
                >
                  <p className="text-sm font-medium text-slate-800">{a.title}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(a.createdAt).toLocaleDateString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6 text-center">
        <h2 className="text-lg font-semibold text-slate-900">
          Faculty member?
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Register for a faculty account — access is granted after admin
          approval.
        </p>
        <Link
          to="/faculty/register"
          className="mt-4 inline-block rounded-lg border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Faculty Registration
        </Link>
      </section>
    </div>
  );
}
