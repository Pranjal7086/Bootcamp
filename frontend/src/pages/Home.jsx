import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAnnouncements } from "../api/announcements";

// Static — mirrors the real Spoken English session plan (see
// backend/src/scripts/seedCourseContent.js for the full content each
// session covers). No backend model is needed for this.
const SCHEDULE = [
  {
    label: "Session 1",
    title: "Confidence & the Learning Loop",
    detail: "Building speaking confidence and a daily practice habit.",
  },
  {
    label: "Session 2",
    title: "Grammar I",
    detail: "Verb forms, helping verbs, modals, and connectors.",
  },
  {
    label: "Session 3",
    title: "Grammar II",
    detail: "All 12 tenses, plus active and passive voice.",
  },
  {
    label: "Session 4",
    title: "Conversational Fluency",
    detail: "Collocations and the 3-2-1 speaking technique.",
  },
  {
    label: "Session 5",
    title: "Professional Speaking",
    detail: "PREP and STAR frameworks for interviews and intros.",
  },
  {
    label: "Special Session",
    title: "Pronunciation",
    detail: "The schwa sound, American English, and professional vocabulary.",
  },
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

      <div className="mt-10 grid gap-6 md:grid-cols-5">
        {/* Schedule — clean vertical timeline */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 md:col-span-3">
          <h2 className="text-lg font-semibold text-slate-900">
            Bootcamp Schedule
          </h2>
          <p className="mt-1 mb-6 text-sm text-slate-500">
            What you'll learn, session by session.
          </p>
          <ol className="relative ml-3 space-y-8 border-l-2 border-indigo-100 pl-7">
            {SCHEDULE.map((item, idx) => (
              <li key={item.label} className="relative">
                <span
                  className={`absolute -left-[2.35rem] flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold text-white ring-4 ring-white ${
                    idx === SCHEDULE.length - 1
                      ? "bg-amber-500"
                      : "bg-indigo-600"
                  }`}
                >
                  {idx === SCHEDULE.length - 1 ? "★" : idx + 1}
                </span>
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                  {item.label}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">
                  {item.title}
                </p>
                <p className="mt-0.5 text-sm text-slate-500">{item.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Announcements preview */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 md:col-span-2">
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
