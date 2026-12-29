import { Router } from "express";
import { requireAuth, optionalAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { attachStudentCourse } from "../middleware/loadCourse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  listAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from "../controllers/announcement.controller.js";

const router = Router();

// Public: the homepage shows an announcements preview to visitors who
// haven't logged in yet. A logged-in visitor (optionalAuth) still gets
// their own course's announcements mixed in, not just the global ones.
router.get(
  "/",
  asyncHandler(optionalAuth),
  asyncHandler(attachStudentCourse),
  asyncHandler(listAnnouncements)
);
router.post(
  "/",
  requireAuth,
  requireRole("faculty", "admin"),
  asyncHandler(createAnnouncement)
);
router.patch(
  "/:id",
  requireAuth,
  requireRole("faculty", "admin"),
  asyncHandler(updateAnnouncement)
);
router.delete(
  "/:id",
  requireAuth,
  requireRole("faculty", "admin"),
  asyncHandler(deleteAnnouncement)
);

export default router;
