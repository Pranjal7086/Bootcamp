import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  listAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from "../controllers/announcement.controller.js";

const router = Router();

router.get("/", requireAuth, asyncHandler(listAnnouncements));
router.post(
  "/",
  requireAuth,
  requireRole("faculty"),
  asyncHandler(createAnnouncement)
);
router.patch(
  "/:id",
  requireAuth,
  requireRole("faculty"),
  asyncHandler(updateAnnouncement)
);
router.delete(
  "/:id",
  requireAuth,
  requireRole("faculty"),
  asyncHandler(deleteAnnouncement)
);

export default router;
