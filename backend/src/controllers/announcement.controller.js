import Announcement from "../models/Announcement.js";
import Course from "../models/Course.js";

// GET /api/announcements  (everyone logged in; query ?course= for faculty)
// Students see admin's bootcamp-wide announcements (course: null) plus
// their own course's faculty announcements. Faculty see bootcamp-wide
// announcements plus their own course(s)' announcements (or one via
// ?course=). Admin sees everything.
export async function listAnnouncements(req, res) {
  let filter = {};

  if (!req.user) {
    // Anonymous homepage preview: bootcamp-wide announcements only.
    filter = { course: null };
  } else if (req.user.role === "student") {
    filter = req.user.course
      ? { $or: [{ course: null }, { course: req.user.course }] }
      : { course: null };
  } else if (req.user.role === "faculty") {
    if (req.query.course) {
      filter = { $or: [{ course: null }, { course: req.query.course }] };
    } else {
      const ownCourseIds = await Course.find({ faculty: req.user.id }).distinct("_id");
      filter = { $or: [{ course: null }, { course: { $in: ownCourseIds } }] };
    }
  }

  const announcements = await Announcement.find(filter)
    .sort({ createdAt: -1 })
    .populate("createdBy", "name role avatar")
    .populate("course", "name");
  res.json({ announcements });
}

// POST /api/announcements
// Faculty must scope to one of their own courses; admin announcements
// are bootcamp-wide (no course).
export async function createAnnouncement(req, res) {
  const { title, body, course: courseId } = req.body;
  if (!title || !body) {
    return res.status(400).json({ message: "title and body are required" });
  }

  let course = null;
  if (req.user.role === "faculty") {
    if (!courseId) {
      return res.status(400).json({ message: "course is required" });
    }
    course = await Course.findOne({ _id: courseId, faculty: req.user.id });
    if (!course) {
      return res.status(403).json({ message: "You don't own that course" });
    }
  }

  const announcement = await Announcement.create({
    title,
    body,
    createdBy: req.user.id,
    course: course?._id ?? null,
  });
  res.status(201).json({ announcement });
}

// PATCH /api/announcements/:id  (faculty, owner only)
export async function updateAnnouncement(req, res) {
  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) {
    return res.status(404).json({ message: "Announcement not found" });
  }
  if (announcement.createdBy.toString() !== req.user.id) {
    return res.status(403).json({ message: "Forbidden" });
  }
  const { title, body } = req.body;
  if (title !== undefined) announcement.title = title;
  if (body !== undefined) announcement.body = body;
  await announcement.save();
  res.json({ announcement });
}

// DELETE /api/announcements/:id  (faculty, owner only)
export async function deleteAnnouncement(req, res) {
  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) {
    return res.status(404).json({ message: "Announcement not found" });
  }
  if (announcement.createdBy.toString() !== req.user.id) {
    return res.status(403).json({ message: "Forbidden" });
  }
  await announcement.deleteOne();
  res.json({ message: "Announcement deleted" });
}
