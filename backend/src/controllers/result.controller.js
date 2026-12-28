import QuizResult from "../models/QuizResult.js";
import Quiz from "../models/Quiz.js";

// GET /api/results  (student: own results; faculty: results for quizzes they created)
// Faculty can filter with ?quizId=
export async function listResults(req, res) {
  if (req.user.role === "student") {
    const results = await QuizResult.find({ student: req.user.id })
      .populate("quiz", "title")
      .sort({ submittedAt: -1 });
    return res.json({ results });
  }

  // faculty
  const ownQuizIds = await Quiz.find({ createdBy: req.user.id }).distinct("_id");
  const filter = { quiz: { $in: ownQuizIds } };
  if (req.query.quizId) filter.quiz = req.query.quizId;

  const results = await QuizResult.find(filter)
    .populate("quiz", "title")
    .populate("student", "name email")
    .sort({ submittedAt: -1 });

  res.json({ results });
}
