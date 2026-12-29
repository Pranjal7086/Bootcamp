import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";
import { getQuizzes, updateQuiz, deleteQuiz } from "../../api/quizzes";
import { useToast } from "../../components/common/Toast";

export default function ManageQuizzes() {
  const { showToast } = useToast();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () =>
    getQuizzes()
      .then((data) => setQuizzes(data.quizzes))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const togglePublish = async (quiz) => {
    try {
      const data = await updateQuiz(quiz._id, { published: !quiz.published });
      setQuizzes((prev) => prev.map((q) => (q._id === quiz._id ? data.quiz : q)));
      showToast(data.quiz.published ? "Quiz published" : "Quiz unpublished");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const onDelete = async (id) => {
    try {
      await deleteQuiz(id);
      setQuizzes((prev) => prev.filter((q) => q._id !== id));
      showToast("Quiz deleted");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <DashboardLayout title="Faculty" items={facultySidebarItems}>
      <PageHeader
        title="Quizzes"
        action={
          <Link
            to="/faculty/quizzes/new"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            + Create Quiz
          </Link>
        }
      />

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : quizzes.length === 0 ? (
        <EmptyState
          title="No quizzes created yet"
          description="Create your first quiz with MCQ, fill-in-the-blank, or matching questions."
        />
      ) : (
        <ul className="space-y-2">
          {quizzes.map((q) => (
            <li
              key={q._id}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-slate-800">{q.title}</p>
                <p className="text-xs text-slate-400">
                  {q.questions.length} question{q.questions.length === 1 ? "" : "s"} •{" "}
                  {q.published ? "Published" : "Draft"}
                  {q.course?.name ? ` • ${q.course.name}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => togglePublish(q)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {q.published ? "Unpublish" : "Publish"}
                </button>
                <button
                  onClick={() => onDelete(q._id)}
                  className="font-medium text-red-600 hover:underline"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardLayout>
  );
}
