import StudyMaterial from "../models/StudyMaterial.js";

// GET /api/materials  (students: all; faculty: all; query ?category=)
export async function listMaterials(req, res) {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  const materials = await StudyMaterial.find(filter)
    .sort({ createdAt: -1 })
    .populate("uploadedBy", "name");
  res.json({ materials });
}

// POST /api/materials  (faculty only)
// Body: { title, description, type, fileUrl, category }
// `fileUrl` is produced by the Phase 4 upload step (Cloudinary/S3) and
// handed to this endpoint already-hosted, or is the external link itself.
export async function createMaterial(req, res) {
  const { title, description, type, fileUrl, category } = req.body;
  if (!title || !type || !fileUrl) {
    return res
      .status(400)
      .json({ message: "title, type and fileUrl are required" });
  }
  const material = await StudyMaterial.create({
    title,
    description,
    type,
    fileUrl,
    category,
    uploadedBy: req.user.id,
  });
  res.status(201).json({ material });
}

// DELETE /api/materials/:id  (faculty who owns it, or admin)
export async function deleteMaterial(req, res) {
  const material = await StudyMaterial.findById(req.params.id);
  if (!material) return res.status(404).json({ message: "Material not found" });

  const isOwner = material.uploadedBy.toString() === req.user.id;
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "Forbidden" });
  }

  await material.deleteOne();
  res.json({ message: "Material deleted" });
}
