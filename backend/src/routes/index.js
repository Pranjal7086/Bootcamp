import { Router } from "express";
import healthRoutes from "./health.routes.js";

const router = Router();

router.use("/health", healthRoutes);

// Mounted in later phases:
// router.use("/auth", authRoutes);              // Phase 3
// router.use("/materials", materialRoutes);      // Phase 4
// router.use("/quizzes", quizRoutes);            // Phase 4
// router.use("/results", resultRoutes);          // Phase 4
// router.use("/announcements", announcementRoutes); // Phase 4
// router.use("/admin", adminRoutes);             // Phase 3 (faculty approvals, codes)

export default router;
