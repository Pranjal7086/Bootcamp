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
