import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  listPendingFaculty,
  approveFaculty,
  rejectFaculty,
  listRegistrationCodes,
  createRegistrationCode,
  updateRegistrationCode,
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

router.get("/registration-codes", asyncHandler(listRegistrationCodes));
router.post("/registration-codes", asyncHandler(createRegistrationCode));
router.patch("/registration-codes/:id", asyncHandler(updateRegistrationCode));

router.get("/users", asyncHandler(listUsers));
router.delete("/users/:id", asyncHandler(deleteUser));

export default router;
