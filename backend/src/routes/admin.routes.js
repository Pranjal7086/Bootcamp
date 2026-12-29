import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  listPendingFaculty,
  approveFaculty,
  rejectFaculty,
  adminStats,
  listUsers,
  deleteUser,
} from "../controllers/admin.controller.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/stats", asyncHandler(adminStats));

router.get("/faculty/pending", asyncHandler(listPendingFaculty));
router.patch("/faculty/:id/approve", asyncHandler(approveFaculty));
router.delete("/faculty/:id", asyncHandler(rejectFaculty));

router.get("/users", asyncHandler(listUsers));
router.delete("/users/:id", asyncHandler(deleteUser));

export default router;
