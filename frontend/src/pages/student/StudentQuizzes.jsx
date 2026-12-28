import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { studentSidebarItems } from "../../components/student/StudentSidebarItems";
import { getQuizzes } from "../../api/quizzes";

export default function StudentQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getQuizzes()
      .then((data) => setQuizzes(data.quizzes))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Student" items={studentSidebarItems}>
      <PageHeader
        title="Quizzes"
        description="Quizzes published by faculty that you can attempt."
      />

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : quizzes.length === 0 ? (
        <EmptyState
          title="No quizzes available right now"
          description="Check back once faculty publish a quiz."
        />
      ) : (
        <ul className="space-y-3">
          {quizzes.map((q) => (
            <li
              key={q._id}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">{q.title}</p>
                {q.description && (
                  <p className="mt-1 text-sm text-slate-500">{q.description}</p>
                )}
                <p className="mt-1 text-xs text-slate-400">
                  {q.questionCount} question{q.questionCount === 1 ? "" : "s"}
                  {q.attempted && (
                    <>
                      {" "}
                      · Scored {q.myScore}/{q.myTotalPoints}
                    </>
                  )}
                </p>
              </div>
              {q.attempted ? (
                <Link
                  to="/student/results"
                  className="shrink-0 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Already attempted
                </Link>
              ) : (
                <Link
                  to={`/student/quizzes/${q._id}`}
                  className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Attempt
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </DashboardLayout>
  );
}
