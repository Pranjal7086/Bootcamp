import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";
import { getResults } from "../../api/results";
import { getQuizzes } from "../../api/quizzes";

export default function StudentResultsOverview() {
  const [results, setResults] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [quizFilter, setQuizFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getResults(), getQuizzes()])
      .then(([resultsData, quizzesData]) => {
        setResults(resultsData.results);
        setQuizzes(quizzesData.quizzes);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!quizFilter) return; // initial load already fetched everything
    setLoading(true);
    getResults(quizFilter)
      .then((data) => setResults(data.results))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [quizFilter]);

  return (
    <DashboardLayout title="Faculty" items={facultySidebarItems}>
      <PageHeader
        title="Student Results"
        description="Quiz performance across all your students."
        action={
          quizzes.length > 0 && (
            <select
              value={quizFilter}
              onChange={(e) => setQuizFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">All quizzes</option>
              {quizzes.map((q) => (
                <option key={q._id} value={q._id}>
                  {q.title}
                </option>
              ))}
            </select>
          )
        }
      />

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : results.length === 0 ? (
        <EmptyState
          title="No quiz results yet"
          description="Once students attempt your quizzes, results will show up here."
        />
      ) : (
        <table className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Quiz</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Submitted</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r._id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium text-slate-800">
                  {r.student?.name}
                </td>
                <td className="px-4 py-3 text-slate-600">{r.quiz?.title}</td>
                <td className="px-4 py-3 text-slate-600">
                  {r.score}/{r.totalPoints}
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
