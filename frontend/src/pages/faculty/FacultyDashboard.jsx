import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";
import { useAuth } from "../../context/AuthContext";
import { getFacultyStats } from "../../api/stats";
import { FACULTY_AVATAR_OPTIONS, AvatarBadge } from "../../components/common/AvatarCatalog";

function AvatarSummary() {
  const { user } = useAuth();
  const currentKey = user?.avatar || "balaram";

  return (
    <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
      <AvatarBadge avatar={currentKey} role="faculty" size="h-14 w-14" />
      <div className="flex-1">
        <p className="text-sm font-semibold text-slate-800">
          {FACULTY_AVATAR_OPTIONS.find((o) => o.key === currentKey)?.label}
        </p>
        <p className="text-xs text-slate-400">Your personal avatar</p>
      </div>
      <Link
        to="/faculty/avatar"
        className="shrink-0 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Change avatar
      </Link>
    </div>
  );
}

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getFacultyStats()
      .then(setStats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Faculty" items={facultySidebarItems}>
      <PageHeader
        title={`Welcome${user?.name ? ", " + user.name.split(" ")[0] : ""}`}
        description="Overview of your bootcamp content."
      />

      <AvatarSummary />

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Registered students" value={stats.registeredStudents} />
            <StatCard label="Uploaded resources" value={stats.uploadedResources} />
            <StatCard label="Published quizzes" value={stats.publishedQuizzes} />
          </div>

          <div className="mt-8">
            <h2 className="mb-3 text-sm font-semibold text-slate-700">
              Recent quiz submissions
            </h2>
            {stats.recentSubmissions.length === 0 ? (
              <EmptyState
                title="No submissions yet"
                description="Student quiz submissions will show up here as they come in."
              />
            ) : (
              <ul className="space-y-2">
                {stats.recentSubmissions.map((s) => (
                  <li
                    key={s._id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm"
                  >
                    <span className="font-medium text-slate-700">
                      {s.student?.name}
                    </span>
                    <span className="text-slate-500">{s.quiz?.title}</span>
                    <span className="font-semibold text-indigo-600">
                      {s.score}/{s.totalPoints}
                    </span>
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
