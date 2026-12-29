import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAnnouncements } from "../api/announcements";
import { RoleBadge } from "../components/common/AnnouncementMeta";
import { AvatarBadge } from "../components/common/AvatarCatalog";

// Static — mirrors the real Spoken English session plan (see
// backend/src/scripts/seedCourseContent.js for the full content each
// session covers). No backend model is needed for this.
const SCHEDULE = [
  {
    label: "Session 1",
    title: "Confidence & the Learning Loop",
    detail: "Building speaking confidence and a daily practice habit.",
    icon: "spark",
    color: "from-blue-900 to-blue-700",
  },
  {
    label: "Session 2",
    title: "Grammar I",
    detail: "Verb forms, helping verbs, modals, and connectors.",
    icon: "book",
    color: "from-blue-900 to-blue-700",
  },
  {
    label: "Session 3",
    title: "Grammar II",
    detail: "All 12 tenses, plus active and passive voice.",
    icon: "book",
    color: "from-blue-900 to-blue-700",
  },
  {
    label: "Session 4",
    title: "Conversational Fluency",
    detail: "Collocations and the 3-2-1 speaking technique.",
    icon: "chat",
    color: "from-blue-900 to-blue-700",
  },
  {
    label: "Session 5",
    title: "Professional English I",
    detail:
      "Group discussions, extempore speaking, email writing, interview preparation, and professional vocabulary.",
    icon: "users",
    color: "from-blue-900 to-blue-700",
  },
  {
    label: "Session 6",
    title: "Professional English II",
    detail: "Presentation skills and confident self-introductions.",
    icon: "presentation",
    color: "from-blue-900 to-blue-700",
  },
];

const ICONS = {
  spark: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 3v3m0 12v3m9-9h-3M6 12H3m14.95-6.95-2.12 2.12M8.17 15.83l-2.12 2.12m0-11.3 2.12 2.12m7.66 7.66 2.12 2.12"
    />
  ),
  book: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25a8.987 8.987 0 0 0-3-.512c-2.305 0-4.408.867-6 2.292m0-14.25v14.25"
    />
  ),
  chat: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"
    />
  ),
  briefcase: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 0 0-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0 1 12 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 0 1-.673-.38m0 0A2.18 2.18 0 0 1 3 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 0 1 3.413-.387m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3a2.25 2.25 0 0 0-2.25 2.25v1.894m7.5 0a48.667 48.667 0 0 0-7.5 0"
    />
  ),
  mic: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"
    />
  ),
  users: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584a6.062 6.062 0 0 1-.037-.666v-.031m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z"
    />
  ),
  presentation: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25a2.25 2.25 0 0 1-2.25 2.25h-2.25m-7.5 0h7.5m-7.5 0-1 3.75m8.5-3.75 1 3.75m0 0 .5 2.25m-.5-2.25h-8.5m0 0-.5 2.25M9 12.75l3-3 3 3"
    />
  ),
};

function SessionIcon({ name }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      className="h-5 w-5"
    >
      {ICONS[name]}
    </svg>
  );
}

export default function Home() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    getAnnouncements()
      .then((data) => setAnnouncements(data.announcements.slice(0, 5)))
      .catch(() => setAnnouncements([]))
      .finally(() => setLoading(false));
  }, []);

  const goTo = (i) =>
    setSlide(((i % announcements.length) + announcements.length) % announcements.length);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* Hero / welcome */}
      <section className="relative flex flex-col items-center gap-4 overflow-hidden rounded-2xl bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 px-6 py-20 text-center shadow-xl">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-blue-400/10 blur-3xl" />
        <span className="relative rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-300 ring-1 ring-amber-400/30">
          Spoken English Bootcamp
        </span>
        <h1 className="relative text-3xl font-semibold text-white sm:text-4xl">
          Speak Fluent, Confident English
        </h1>
        <p className="relative max-w-xl text-blue-100">
          Your digital companion for the English Training Bootcamp — grammar,
          pronunciation, and conversation practice, plus quizzes and
          progress tracking, all in one place.
        </p>
        <div className="relative mt-2 flex gap-3">
          <Link
            to="/login"
            className="rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-semibold text-blue-950 shadow-sm hover:bg-amber-300"
          >
            Student Login
          </Link>
          <Link
            to="/register"
            className="rounded-lg border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium text-white backdrop-blur hover:bg-white/20"
          >
            Register
          </Link>
        </div>
      </section>

      <div className="mt-10 grid gap-6 md:grid-cols-5">
        {/* Schedule — clean vertical timeline */}
        <section className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-b from-white to-blue-50/50 p-6 shadow-sm md:col-span-3">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-900/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-10 -left-6 h-32 w-32 rounded-full bg-amber-300/20 blur-2xl" />
          <h2 className="text-lg font-semibold text-blue-950">
            Bootcamp English Training Schedule
          </h2>
          <p className="mt-1 mb-7 text-sm text-slate-500">
            What you'll learn to speak, session by session.
          </p>
          <ol className="relative ml-3 space-y-6 border-l-2 border-dashed border-blue-300 pl-8">
            {SCHEDULE.map((item) => (
              <li key={item.label} className="group relative">
                <span
                  className={`absolute -left-[2.9rem] flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br text-white shadow-md ring-4 ring-white transition-transform duration-200 group-hover:scale-110 ${item.color}`}
                >
                  <SessionIcon name={item.icon} />
                </span>
                <div className="rounded-xl px-3 py-2 transition-colors duration-200 group-hover:bg-white group-hover:shadow-sm">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-blue-800">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-sm leading-snug text-slate-500">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Announcements preview — carousel */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 md:col-span-2">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Latest Announcements
          </h2>

          {loading ? (
            <p className="text-sm text-slate-400">Loading...</p>
          ) : announcements.length === 0 ? (
            <p className="text-sm text-slate-400">No announcements yet.</p>
          ) : (
            <>
              <div className="relative">
                {announcements.length > 1 && (
                  <button
                    type="button"
                    onClick={() => goTo(slide - 1)}
                    aria-label="Previous announcement"
                    className="absolute -left-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm hover:bg-slate-50"
                  >
                    ‹
                  </button>
                )}

                <div className="mx-6 min-h-[132px] rounded-xl border border-slate-100 bg-gradient-to-br from-slate-50 to-white px-5 py-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-800">
                      {announcements[slide].title}
                    </p>
                    <span className="shrink-0 text-xs text-slate-400">
                      {new Date(announcements[slide].createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-snug text-slate-600">
                    {announcements[slide].body}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {announcements[slide].createdBy?.role !== "admin" && (
                      <AvatarBadge
                        avatar={announcements[slide].createdBy?.avatar}
                        role={announcements[slide].createdBy?.role}
                        size="h-6 w-6"
                      />
                    )}
                    <RoleBadge role={announcements[slide].createdBy?.role} />
                    {announcements[slide].createdBy?.name && (
                      <span className="text-xs text-slate-400">
                        {announcements[slide].createdBy.name}
                      </span>
                    )}
                  </div>
                </div>

                {announcements.length > 1 && (
                  <button
                    type="button"
                    onClick={() => goTo(slide + 1)}
                    aria-label="Next announcement"
                    className="absolute -right-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm hover:bg-slate-50"
                  >
                    ›
                  </button>
                )}
              </div>

              {announcements.length > 1 && (
                <div className="mt-4 flex justify-center gap-1.5">
                  {announcements.map((a, i) => (
                    <button
                      key={a._id}
                      type="button"
                      onClick={() => goTo(i)}
                      aria-label={`Go to announcement ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all ${
                        i === slide ? "w-5 bg-indigo-600" : "w-1.5 bg-slate-300"
                      }`}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <section className="mt-10 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-amber-50/40 p-6 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-blue-950">
          English Trainer?
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Register for a faculty account to upload materials, publish
          quizzes, and track student progress — access is granted after
          admin approval.
        </p>
        <Link
          to="/faculty/register"
          className="mt-4 inline-block rounded-lg border border-blue-900 px-5 py-2 text-sm font-medium text-blue-900 hover:bg-blue-900 hover:text-white"
        >
          Faculty Registration
        </Link>
      </section>
    </div>
  );
}
