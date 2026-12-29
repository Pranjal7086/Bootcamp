import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { attachStudentCourse } from "../middleware/loadCourse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { studentStats } from "../controllers/student.controller.js";

const router = Router();

router.get(
  "/stats",
  requireAuth,
  requireRole("student"),
  asyncHandler(attachStudentCourse),
  asyncHandler(studentStats)
);

export default router;
