import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { studentSidebarItems } from "../../components/student/StudentSidebarItems";
import { getResults } from "../../api/results";

export default function StudentResults() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getResults()
      .then((data) => setResults(data.results))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Student" items={studentSidebarItems}>
      <PageHeader title="My Results" description="Your quiz scores over time." />

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : results.length === 0 ? (
        <EmptyState
          title="No quiz attempts yet"
          description="Once you attempt a quiz, your score will show up here."
        />
      ) : (
        <table className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Quiz</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Submitted</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r._id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium text-slate-800">
                  {r.quiz?.title || "Deleted quiz"}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {r.score} / {r.totalPoints} (
                  {Math.round((r.score / r.totalPoints) * 100)}%)
                </td>
                <td className="px-4 py-3 text-slate-400">
                  {new Date(r.submittedAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </DashboardLayout>
  );
}
