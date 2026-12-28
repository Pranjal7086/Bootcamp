import Quiz from "../models/Quiz.js";
import QuizResult from "../models/QuizResult.js";
import { gradeQuiz } from "../utils/gradeQuiz.js";
import { sanitizeQuizForStudent } from "../utils/sanitizeQuiz.js";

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

  if (req.user.role !== "student") {
    return res.json({ quizzes });
  }

  // Students get question count only (not the answer key), plus whether
  // they've already attempted each quiz so the UI can show that upfront
  // instead of letting them fill out a quiz they can't submit.
  const attemptedResults = await QuizResult.find({
    student: req.user.id,
    quiz: { $in: quizzes.map((q) => q._id) },
  }).select("quiz score totalPoints");
  const attemptedByQuiz = new Map(
    attemptedResults.map((r) => [r.quiz.toString(), r])
  );

  const shaped = quizzes.map((q) => {
    const obj = q.toObject();
    obj.questionCount = obj.questions.length;
    delete obj.questions;
    const result = attemptedByQuiz.get(q._id.toString());
    obj.attempted = Boolean(result);
    if (result) {
      obj.myScore = result.score;
      obj.myTotalPoints = result.totalPoints;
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
    const existing = await QuizResult.findOne({
      quiz: quiz._id,
      student: req.user.id,
    });
    const sanitized = sanitizeQuizForStudent(quiz.toObject());
    if (existing) {
      sanitized.attempted = true;
      sanitized.myResult = {
        score: existing.score,
        totalPoints: existing.totalPoints,
      };
    }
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

  try {
    const result = await QuizResult.create({
      quiz: quiz._id,
      student: req.user.id,
      answers,
      score,
      totalPoints,
    });
    res.status(201).json({ result });
  } catch (err) {
    // Unique index on (quiz, student) — catches a race where two
    // submissions both passed the findOne check above (e.g. a
    // double-click or a retried request).
    if (err.code === 11000) {
      return res.status(409).json({ message: "You've already attempted this quiz" });
    }
    throw err;
  }
}
