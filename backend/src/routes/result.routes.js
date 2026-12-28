import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { listResults } from "../controllers/result.controller.js";

const router = Router();

router.get("/", requireAuth, requireRole("student", "faculty"), asyncHandler(listResults));

export default router;
