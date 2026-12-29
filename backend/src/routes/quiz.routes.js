import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { attachStudentCourse } from "../middleware/loadCourse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  listQuizzes,
  getQuiz,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  submitQuiz,
} from "../controllers/quiz.controller.js";

const router = Router();

router.get("/", requireAuth, asyncHandler(attachStudentCourse), asyncHandler(listQuizzes));
router.get("/:id", requireAuth, asyncHandler(attachStudentCourse), asyncHandler(getQuiz));
router.post("/", requireAuth, requireRole("faculty"), asyncHandler(createQuiz));
router.patch(
  "/:id",
  requireAuth,
  requireRole("faculty"),
  asyncHandler(updateQuiz)
);
router.delete(
  "/:id",
  requireAuth,
  requireRole("faculty"),
  asyncHandler(deleteQuiz)
);
router.post(
  "/:id/submit",
  requireAuth,
  requireRole("student"),
  asyncHandler(attachStudentCourse),
  asyncHandler(submitQuiz)
);

export default router;
