import streamifier from "streamifier";
import StudyMaterial from "../models/StudyMaterial.js";
import Course from "../models/Course.js";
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

// GET /api/materials  (query ?category=, ?course= for faculty)
// Students: only materials in their own enrolled course.
// Faculty: materials across all courses they own, or one of them via
// ?course=. Admin: everything.
export async function listMaterials(req, res) {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;

  if (req.user.role === "student") {
    if (!req.user.course) return res.json({ materials: [] });
    filter.course = req.user.course;
  } else if (req.user.role === "faculty") {
    if (req.query.course) {
      filter.course = req.query.course;
    } else {
      const ownCourseIds = await Course.find({ faculty: req.user.id }).distinct("_id");
      filter.course = { $in: ownCourseIds };
    }
  }

  const materials = await StudyMaterial.find(filter)
    .sort({ createdAt: -1 })
    .populate("uploadedBy", "name")
    .populate("course", "name");
  res.json({ materials });
}

// POST /api/materials  (faculty only)
// multipart/form-data: title, description, category, type ("pdf"|"doc"|"image"|"link"), course
// - type "link": body.externalLink is used as fileUrl, no file needed.
// - otherwise: body.file (via multer) is uploaded to Cloudinary.
export async function createMaterial(req, res) {
  const { title, description, category, type, externalLink, course: courseId } = req.body;
  if (!title || !type) {
    return res.status(400).json({ message: "title and type are required" });
  }
  if (!courseId) {
    return res.status(400).json({ message: "course is required" });
  }
  const course = await Course.findOne({ _id: courseId, faculty: req.user.id });
  if (!course) {
    return res.status(403).json({ message: "You don't own that course" });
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
    course: course._id,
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
