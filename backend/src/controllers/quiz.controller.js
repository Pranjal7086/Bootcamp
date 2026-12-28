import Quiz from "../models/Quiz.js";
import QuizResult from "../models/QuizResult.js";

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
          pairs: pairs.map((p) => ({ prompt: p.prompt })), // answers stripped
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

  const submitted = req.body.answers || [];
  const byId = new Map(submitted.map((a) => [String(a.questionId), a.response]));

  let score = 0;
  let totalPoints = 0;
  const answers = quiz.questions.map((q) => {
    totalPoints += q.points || 1;
    const response = byId.get(String(q._id));
    let isCorrect = false;

    if (q.type === "mcq" || q.type === "fill_blank") {
      isCorrect =
        typeof response === "string" &&
        response.trim().toLowerCase() === (q.correctAnswer || "").trim().toLowerCase();
    } else if (q.type === "matching") {
      // response expected as [{ prompt, answer }]
      isCorrect =
        Array.isArray(response) &&
        response.length === q.pairs.length &&
        q.pairs.every((pair) =>
          response.some(
            (r) =>
              r.prompt === pair.prompt &&
              String(r.answer).trim().toLowerCase() ===
                pair.answer.trim().toLowerCase()
          )
        );
    }

    if (isCorrect) score += q.points || 1;
    return { question: q._id, response, isCorrect };
  });

  const result = await QuizResult.create({
    quiz: quiz._id,
    student: req.user.id,
    answers,
    score,
    totalPoints,
  });

  res.status(201).json({ result });
}
