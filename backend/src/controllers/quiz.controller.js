import Quiz from "../models/Quiz.js";
import QuizResult from "../models/QuizResult.js";
import { gradeQuiz } from "../utils/gradeQuiz.js";

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// GET /api/quizzes
// Students only ever see published quizzes; faculty see their own
// (published and drafts).
export async function listQuizzes(req, res) {
  const filter =
    req.user.role === "student"
      ? { published: true }
      : { createdBy: req.user.id };

  const quizzes = await Quiz.find(filter)
    .select("title description published createdAt questions")
    .sort({ createdAt: -1 });

  // Students get question count only, not the answer key.
  const shaped = quizzes.map((q) => {
    const obj = q.toObject();
    if (req.user.role === "student") {
      obj.questionCount = obj.questions.length;
      delete obj.questions;
    }
    return obj;
  });

  res.json({ quizzes: shaped });
}

// GET /api/quizzes/:id
// Students attempting a quiz must not receive correctAnswer/pairs.answer.
export async function getQuiz(req, res) {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });

  if (req.user.role === "student") {
    if (!quiz.published) {
      return res.status(403).json({ message: "This quiz isn't available" });
    }
    const sanitized = quiz.toObject();
    sanitized.questions = sanitized.questions.map((q) => {
      const { correctAnswer, pairs, ...rest } = q;
      return {
        ...rest,
        ...(pairs && {
          // Prompts keep their order; the answer pool is shuffled and
          // de-linked from prompt order so the correct pairing isn't
          // visible from the response shape.
          pairs: pairs.map((p) => ({ prompt: p.prompt })),
          options: shuffle(pairs.map((p) => p.answer)),
        }),
      };
    });
    return res.json({ quiz: sanitized });
  }

  res.json({ quiz });
}

// POST /api/quizzes  (faculty only)
// Body: { title, description, questions: [...] }
export async function createQuiz(req, res) {
  const { title, description, questions } = req.body;
  if (!title) return res.status(400).json({ message: "title is required" });

  const quiz = await Quiz.create({
    title,
    description,
    questions: questions || [],
    createdBy: req.user.id,
  });
  res.status(201).json({ quiz });
}

// PATCH /api/quizzes/:id  (faculty, owner only) — edit or publish/unpublish
export async function updateQuiz(req, res) {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });
  if (quiz.createdBy.toString() !== req.user.id) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const { title, description, questions, published } = req.body;
  if (title !== undefined) quiz.title = title;
  if (description !== undefined) quiz.description = description;
  if (questions !== undefined) quiz.questions = questions;
  if (published !== undefined) quiz.published = published;

  await quiz.save();
  res.json({ quiz });
}

// DELETE /api/quizzes/:id  (faculty, owner only)
export async function deleteQuiz(req, res) {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });
  if (quiz.createdBy.toString() !== req.user.id) {
    return res.status(403).json({ message: "Forbidden" });
  }
  await quiz.deleteOne();
  res.json({ message: "Quiz deleted" });
}

// POST /api/quizzes/:id/submit  (student only)
// Body: { answers: [{ questionId, response }] }
// Auto-grades mcq, fill_blank (case-insensitive) and matching
// (every pair must match) question types.
export async function submitQuiz(req, res) {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz || !quiz.published) {
    return res.status(404).json({ message: "Quiz not found" });
  }

  const existing = await QuizResult.findOne({
    quiz: quiz._id,
    student: req.user.id,
  });
  if (existing) {
    return res.status(409).json({ message: "You've already attempted this quiz" });
  }

  const { answers, score, totalPoints } = gradeQuiz(
    quiz.questions,
    req.body.answers
  );

  const result = await QuizResult.create({
    quiz: quiz._id,
    student: req.user.id,
    answers,
    score,
    totalPoints,
  });

  res.status(201).json({ result });
}
