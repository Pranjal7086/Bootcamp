import StudyMaterial from "../models/StudyMaterial.js";
import Quiz from "../models/Quiz.js";
import QuizResult from "../models/QuizResult.js";

// GET /api/student/stats
export async function studentStats(req, res) {
  const course = req.user.course;
  const [materialCount, openQuizCount, results] = await Promise.all([
    course ? StudyMaterial.countDocuments({ course }) : 0,
    course ? Quiz.countDocuments({ published: true, course }) : 0,
    QuizResult.find({ student: req.user.id }).select("score totalPoints"),
  ]);

  const avgPercent = results.length
    ? Math.round(
        (results.reduce((sum, r) => sum + r.score / r.totalPoints, 0) /
          results.length) *
          100
      )
    : null;

  res.json({
    availableMaterials: materialCount,
    openQuizzes: openQuizCount,
    averageQuizScore: avgPercent, // null if the student hasn't attempted any quiz
  });
}
