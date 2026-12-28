import { Router } from "express";
import healthRoutes from "./health.routes.js";
import authRoutes from "./auth.routes.js";
import materialRoutes from "./material.routes.js";
import quizRoutes from "./quiz.routes.js";
import resultRoutes from "./result.routes.js";
import announcementRoutes from "./announcement.routes.js";
import adminRoutes from "./admin.routes.js";
import facultyRoutes from "./faculty.routes.js";
import studentRoutes from "./student.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/materials", materialRoutes);
router.use("/quizzes", quizRoutes);
router.use("/results", resultRoutes);
router.use("/announcements", announcementRoutes);
router.use("/admin", adminRoutes);
router.use("/faculty", facultyRoutes);
router.use("/student", studentRoutes);

export default router;
