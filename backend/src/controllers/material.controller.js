import streamifier from "streamifier";
import StudyMaterial from "../models/StudyMaterial.js";
import cloudinary from "../config/cloudinary.js";

// Cloudinary's "auto" detection is reliable for images/video but can mishandle
// office documents (pdf/doc/docx etc.) — those must go up as "raw" so they are
// stored and served byte-for-byte instead of being rejected or mistyped.
function uploadBufferToCloudinary(buffer, resourceType = "raw") {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: resourceType, folder: "bootcamp-materials" },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
}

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
// multipart/form-data: title, description, category, type ("pdf"|"doc"|"image"|"link")
// - type "link": body.externalLink is used as fileUrl, no file needed.
// - otherwise: body.file (via multer) is uploaded to Cloudinary.
export async function createMaterial(req, res) {
  const { title, description, category, type, externalLink } = req.body;
  if (!title || !type) {
    return res.status(400).json({ message: "title and type are required" });
  }

  let fileUrl;
  if (type === "link") {
    if (!externalLink) {
      return res.status(400).json({ message: "externalLink is required for type 'link'" });
    }
    fileUrl = externalLink;
  } else {
    if (!req.file) {
      return res.status(400).json({ message: "A file is required for this material type" });
    }
    const resourceType = type === "image" ? "image" : "raw";
    const result = await uploadBufferToCloudinary(req.file.buffer, resourceType);
    fileUrl = result.secure_url;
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
