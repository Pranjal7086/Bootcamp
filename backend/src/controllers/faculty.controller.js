import User from "../models/User.js";
import StudyMaterial from "../models/StudyMaterial.js";
import Quiz from "../models/Quiz.js";
import QuizResult from "../models/QuizResult.js";
import Course from "../models/Course.js";

// GET /api/faculty/stats
export async function facultyStats(req, res) {
  const ownCourseIds = await Course.find({ faculty: req.user.id }).distinct("_id");

  const [studentCount, resourceCount, quizzes] = await Promise.all([
    User.countDocuments({ role: "student", course: { $in: ownCourseIds } }),
    StudyMaterial.countDocuments({ uploadedBy: req.user.id }),
    Quiz.find({ createdBy: req.user.id }).select("_id published"),
  ]);

  const quizIds = quizzes.map((q) => q._id);
  const publishedCount = quizzes.filter((q) => q.published).length;

  const recentSubmissions = await QuizResult.find({ quiz: { $in: quizIds } })
    .sort({ submittedAt: -1 })
    .limit(5)
    .populate("quiz", "title")
    .populate("student", "name");

  res.json({
    registeredStudents: studentCount,
    uploadedResources: resourceCount,
    publishedQuizzes: publishedCount,
    recentSubmissions,
  });
}
