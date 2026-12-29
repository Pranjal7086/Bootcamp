import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { studentSidebarItems } from "../../components/student/StudentSidebarItems";
import { useAuth } from "../../context/AuthContext";
import { getStudentStats } from "../../api/stats";
import { getAnnouncements } from "../../api/announcements";
import { updateAvatar } from "../../api/auth";
import { AVATAR_OPTIONS, AvatarIcon, AvatarBadge } from "../../components/common/AvatarCatalog";
import { useToast } from "../../components/common/Toast";

function AvatarPicker() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(null);

  const choose = async (key) => {
    setSaving(key);
    try {
      const data = await updateAvatar(key);
      setUser(data.user);
      setOpen(false);
      showToast("Avatar updated");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="relative mb-6 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
      <AvatarBadge avatar={user?.avatar} size="h-14 w-14" />
      <div className="flex-1">
        <p className="text-sm font-semibold text-slate-800">
          {user?.avatar
            ? AVATAR_OPTIONS.find((o) => o.key === user.avatar)?.label
            : "No avatar chosen yet"}
        </p>
        <p className="text-xs text-slate-400">Your personal avatar</p>
      </div>
      <button
        onClick={() => setOpen((o) => !o)}
        className="shrink-0 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        {open ? "Close" : user?.avatar ? "Change avatar" : "Choose avatar"}
      </button>

      {open && (
        <div className="absolute left-4 right-4 top-full z-10 mt-2 grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-lg sm:grid-cols-6">
          {AVATAR_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              onClick={() => choose(opt.key)}
              disabled={saving !== null}
              className={`flex flex-col items-center gap-1.5 rounded-lg p-2 transition-colors hover:bg-indigo-50 ${
                user?.avatar === opt.key ? "bg-indigo-50 ring-1 ring-indigo-300" : ""
              }`}
            >
              <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-slate-200">
                <AvatarIcon avatar={opt.key} className="h-full w-full" />
              </span>
              <span className="text-xs font-medium text-slate-600">
                {saving === opt.key ? "Saving..." : opt.label}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [statsData, announcementsData] = await Promise.all([
          getStudentStats(),
          getAnnouncements(),
        ]);
        if (cancelled) return;
        setStats(statsData);
        setAnnouncements(announcementsData.announcements.slice(0, 3));
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <DashboardLayout title="Student" items={studentSidebarItems}>
      <PageHeader
        title={`Welcome back${user?.name ? ", " + user.name.split(" ")[0] : ""}`}
        description="Here's what's new in the bootcamp."
      />

      <AvatarPicker />

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Study materials" value={stats.availableMaterials} />
            <StatCard label="Open quizzes" value={stats.openQuizzes} />
            <StatCard
              label="Avg. quiz score"
              value={stats.averageQuizScore === null ? "--" : `${stats.averageQuizScore}%`}
            />
          </div>

          <div className="mt-8">
            <h2 className="mb-3 text-sm font-semibold text-slate-700">
              Recent announcements
            </h2>
            {announcements.length === 0 ? (
              <EmptyState
                title="No announcements yet"
                description="Faculty announcements will show up here once they're published."
              />
            ) : (
              <ul className="space-y-3">
                {announcements.map((a) => (
                  <li
                    key={a._id}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-3"
                  >
                    <p className="text-sm font-medium text-slate-800">{a.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{a.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
