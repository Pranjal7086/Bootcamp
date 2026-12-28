import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";
import { useAuth } from "../../context/AuthContext";
import { getFacultyStats } from "../../api/stats";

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
