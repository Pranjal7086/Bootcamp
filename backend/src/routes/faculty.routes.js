import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { facultyStats } from "../controllers/faculty.controller.js";

const router = Router();

router.get("/stats", requireAuth, requireRole("faculty"), asyncHandler(facultyStats));

export default router;
