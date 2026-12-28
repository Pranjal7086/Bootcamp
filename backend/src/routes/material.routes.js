import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { upload } from "../middleware/upload.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  listMaterials,
  createMaterial,
  deleteMaterial,
} from "../controllers/material.controller.js";

const router = Router();

router.get("/", requireAuth, asyncHandler(listMaterials));
router.post(
  "/",
  requireAuth,
  requireRole("faculty"),
  upload.single("file"),
  asyncHandler(createMaterial)
);
router.delete(
  "/:id",
  requireAuth,
  requireRole("faculty", "admin"),
  asyncHandler(deleteMaterial)
);

export default router;
