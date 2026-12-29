import Announcement from "../models/Announcement.js";

// GET /api/announcements  (everyone logged in)
export async function listAnnouncements(req, res) {
  const announcements = await Announcement.find()
    .sort({ createdAt: -1 })
    .populate("createdBy", "name role avatar");
  res.json({ announcements });
}

// POST /api/announcements  (faculty only)
export async function createAnnouncement(req, res) {
  const { title, body } = req.body;
  if (!title || !body) {
    return res.status(400).json({ message: "title and body are required" });
  }
  const announcement = await Announcement.create({
    title,
    body,
    createdBy: req.user.id,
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
