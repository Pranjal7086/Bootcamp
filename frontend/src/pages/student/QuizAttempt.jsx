import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { studentSidebarItems } from "../../components/student/StudentSidebarItems";
import { getQuiz, submitQuiz } from "../../api/quizzes";

export default function QuizAttempt() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({}); // questionId -> response
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    getQuiz(id)
      .then((data) => setQuiz(data.quiz))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const setAnswer = (questionId, response) =>
    setAnswers((prev) => ({ ...prev, [questionId]: response }));

  const setMatchingAnswer = (questionId, prompt, answer) =>
    setAnswers((prev) => {
      const current = prev[questionId] || [];
      const withoutPrompt = current.filter((r) => r.prompt !== prompt);
      return { ...prev, [questionId]: [...withoutPrompt, { prompt, answer }] };
    });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = Object.entries(answers).map(([questionId, response]) => ({
        questionId,
        response,
      }));
      const data = await submitQuiz(id, payload);
      setResult(data.result);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Student" items={studentSidebarItems}>
        <Loader />
      </DashboardLayout>
    );
  }

  if (error && !quiz) {
    return (
      <DashboardLayout title="Student" items={studentSidebarItems}>
        <ErrorMessage message={error} />
      </DashboardLayout>
    );
  }

  const existingResult = result || quiz?.myResult;

  if (existingResult) {
    const percent = Math.round(
      (existingResult.score / existingResult.totalPoints) * 100
    );
    return (
      <DashboardLayout title="Student" items={studentSidebarItems}>
        <PageHeader
          title={result ? "Quiz submitted" : "Already attempted"}
          description={
            result
              ? undefined
              : "You can only attempt each quiz once — here's your result."
          }
        />
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-4xl font-semibold text-indigo-600">{percent}%</p>
          <p className="mt-2 text-sm text-slate-500">
            {existingResult.score} / {existingResult.totalPoints} points
          </p>
          <button
            onClick={() => navigate("/student/results")}
            className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            View all results
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Student" items={studentSidebarItems}>
      <PageHeader title={quiz.title} description={quiz.description} />
      <form onSubmit={onSubmit} className="space-y-6">
        <ErrorMessage message={error} />
        {quiz.questions.map((q, idx) => (
          <div key={q._id} className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="mb-3 text-sm font-medium text-slate-800">
              {idx + 1}. {q.questionText}
            </p>

            {q.type === "mcq" && (
              <div className="space-y-2">
                {q.options.map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-2 text-sm text-slate-700"
                  >
                    <input
                      type="radio"
                      name={q._id}
                      value={opt}
                      checked={answers[q._id] === opt}
                      onChange={() => setAnswer(q._id, opt)}
                    />
                    {opt}
                  </label>
                ))}
              </div>
            )}

            {q.type === "fill_blank" && (
              <input
                type="text"
                value={answers[q._id] || ""}
                onChange={(e) => setAnswer(q._id, e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Your answer"
              />
            )}

            {q.type === "matching" && (
              <div className="space-y-2">
                {q.pairs.map((pair) => (
                  <div key={pair.prompt} className="flex items-center gap-3">
                    <span className="w-1/2 text-sm text-slate-700">
                      {pair.prompt}
                    </span>
                    <select
                      value={
                        (answers[q._id] || []).find((r) => r.prompt === pair.prompt)
                          ?.answer || ""
                      }
                      onChange={(e) =>
                        setMatchingAnswer(q._id, pair.prompt, e.target.value)
                      }
                      className="w-1/2 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="">Select a match...</option>
                      {q.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit Quiz"}
        </button>
      </form>
    </DashboardLayout>
  );
}
