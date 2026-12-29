import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import DashboardLayout from "../../components/common/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import FormField from "../../components/common/FormField";
import { facultySidebarItems } from "../../components/faculty/FacultySidebarItems";
import { createQuiz } from "../../api/quizzes";
import { getMyCourses } from "../../api/courses";
import { useToast } from "../../components/common/Toast";

function emptyQuestion(type) {
  if (type === "mcq") {
    return { type, questionText: "", options: ["", ""], correctAnswer: "", points: 1 };
  }
  if (type === "fill_blank") {
    return { type, questionText: "", correctAnswer: "", points: 1 };
  }
  return {
    type: "matching",
    questionText: "",
    pairs: [
      { prompt: "", answer: "" },
      { prompt: "", answer: "" },
    ],
    points: 1,
  };
}

export default function CreateQuiz() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [courses, setCourses] = useState([]);
  const [course, setCourse] = useState("");
  const [loadingCourses, setLoadingCourses] = useState(true);

  useEffect(() => {
    getMyCourses()
      .then((data) => {
        setCourses(data.courses);
        setCourse(data.courses[0]?._id ?? "");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingCourses(false));
  }, []);

  const addQuestion = (type) => setQuestions((qs) => [...qs, emptyQuestion(type)]);
  const removeQuestion = (idx) => setQuestions((qs) => qs.filter((_, i) => i !== idx));
  const updateQuestion = (idx, patch) =>
    setQuestions((qs) => qs.map((q, i) => (i === idx ? { ...q, ...patch } : q)));

  const validate = () => {
    if (!course) return "Choose which course this quiz belongs to.";
    if (!title.trim()) return "Give the quiz a title.";
    if (questions.length === 0) return "Add at least one question.";
    for (const q of questions) {
      if (!q.questionText.trim()) return "Every question needs text.";
      if (q.type === "mcq") {
        if (q.options.some((o) => !o.trim())) return "Fill in all MCQ options.";
        if (!q.correctAnswer.trim()) return "Pick the correct MCQ answer.";
      }
      if (q.type === "fill_blank" && !q.correctAnswer.trim()) {
        return "Set the correct answer for the fill-in-the-blank question.";
      }
      if (q.type === "matching" && q.pairs.some((p) => !p.prompt.trim() || !p.answer.trim())) {
        return "Fill in all matching pairs.";
      }
    }
    return "";
  };

  const save = async (published) => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await createQuiz({ title, description, questions, published, course });
      showToast(published ? "Quiz published" : "Quiz saved as draft");
      navigate("/faculty/quizzes");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!loadingCourses && courses.length === 0) {
    return (
      <DashboardLayout title="Faculty" items={facultySidebarItems}>
        <PageHeader
          title="Create Quiz"
          description="Add multiple choice, fill-in-the-blank, or matching questions."
        />
        <EmptyState
          title="You don't have a course yet"
          description="Create a course first, then come back here to build a quiz for it."
          action={
            <Link
              to="/faculty/courses"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Go to My Courses
            </Link>
          }
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Faculty" items={facultySidebarItems}>
      <PageHeader
        title="Create Quiz"
        description="Add multiple choice, fill-in-the-blank, or matching questions."
      />

      <ErrorMessage message={error} />

      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">Course</span>
          <select
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          >
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <FormField label="Quiz title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <FormField
          label="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="my-6 space-y-4">
        {questions.map((q, idx) => (
          <QuestionEditor
            key={idx}
            index={idx}
            question={q}
            onChange={(patch) => updateQuestion(idx, patch)}
            onRemove={() => removeQuestion(idx)}
          />
        ))}
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => addQuestion("mcq")}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          + Multiple choice
        </button>
        <button
          onClick={() => addQuestion("fill_blank")}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          + Fill in the blank
        </button>
        <button
          onClick={() => addQuestion("matching")}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          + Matching
        </button>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => save(false)}
          disabled={submitting}
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Save as draft
        </button>
        <button
          onClick={() => save(true)}
          disabled={submitting}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          Publish
        </button>
      </div>
    </DashboardLayout>
  );
}

function QuestionEditor({ index, question, onChange, onRemove }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Question {index + 1} — {question.type.replace("_", " ")}
        </span>
        <button onClick={onRemove} className="text-xs font-medium text-red-600 hover:underline">
          Remove
        </button>
      </div>

      <FormField
        label="Question text"
        value={question.questionText}
        onChange={(e) => onChange({ questionText: e.target.value })}
      />

      {question.type === "mcq" && (
        <div className="mt-3 space-y-2">
          {question.options.map((opt, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="radio"
                name={`correct-${index}`}
                checked={question.correctAnswer === opt && opt !== ""}
                onChange={() => onChange({ correctAnswer: opt })}
              />
              <input
                type="text"
                value={opt}
                onChange={(e) => {
                  const options = [...question.options];
                  const prev = options[i];
                  options[i] = e.target.value;
                  const correctAnswer =
                    question.correctAnswer === prev ? e.target.value : question.correctAnswer;
                  onChange({ options, correctAnswer });
                }}
                placeholder={`Option ${i + 1}`}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
          ))}
          <button
            onClick={() => onChange({ options: [...question.options, ""] })}
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            + Add option
          </button>
          <p className="text-xs text-slate-400">Select the radio button next to the correct option.</p>
        </div>
      )}

      {question.type === "fill_blank" && (
        <div className="mt-3">
          <FormField
            label="Correct answer"
            value={question.correctAnswer}
            onChange={(e) => onChange({ correctAnswer: e.target.value })}
          />
        </div>
      )}

      {question.type === "matching" && (
        <div className="mt-3 space-y-2">
          {question.pairs.map((pair, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="text"
                value={pair.prompt}
                onChange={(e) => {
                  const pairs = [...question.pairs];
                  pairs[i] = { ...pairs[i], prompt: e.target.value };
                  onChange({ pairs });
                }}
                placeholder="Prompt"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
              <span className="text-slate-400">→</span>
              <input
                type="text"
                value={pair.answer}
                onChange={(e) => {
                  const pairs = [...question.pairs];
                  pairs[i] = { ...pairs[i], answer: e.target.value };
                  onChange({ pairs });
                }}
                placeholder="Match"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
          ))}
          <button
            onClick={() =>
              onChange({ pairs: [...question.pairs, { prompt: "", answer: "" }] })
            }
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            + Add pair
          </button>
        </div>
      )}
    </div>
  );
}
