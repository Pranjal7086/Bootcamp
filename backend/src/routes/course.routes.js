import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createCourse,
  listMyCourses,
  updateCourse,
  listAllCourses,
} from "../controllers/course.controller.js";

const router = Router();

router.use(requireAuth);

router.post("/", requireRole("faculty"), asyncHandler(createCourse));
router.get("/mine", requireRole("faculty"), asyncHandler(listMyCourses));
router.patch("/:id", requireRole("faculty"), asyncHandler(updateCourse));
router.get("/", requireRole("admin"), asyncHandler(listAllCourses));

export default router;
