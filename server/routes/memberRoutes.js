const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const Member = require("../models/Member");

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  cb(null, ext && mime);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// POST /api/members — add new member
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const { name, rollNumber, year, degree, email, role, project, hobbies, certificate, internship, aboutAim } = req.body;

    if (!name || !rollNumber || !year || !degree || !email || !role) {
      return res.status(400).json({ message: "Please fill all required fields." });
    }

    // Prevent duplicate roll numbers
    const existing = await Member.findOne({ rollNumber });
    if (existing) {
      return res.status(400).json({ message: `Roll number "${rollNumber}" already exists.` });
    }

    const hobbiesArr = hobbies
      ? hobbies.split(",").map((h) => h.trim()).filter(Boolean)
      : [];

    const member = new Member({
      name, rollNumber, year, degree, email, role,
      project: project || "",
      hobbies: hobbiesArr,
      certificate: certificate || "",
      internship: internship || "",
      aboutAim: aboutAim || "",
      image: req.file ? `uploads/${req.file.filename}` : "",
    });

    await member.save();
    res.status(201).json({ message: "Member added successfully!", member });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/members?search=keyword — get all members (with optional search)
router.get("/", async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { rollNumber: { $regex: search, $options: "i" } },
          { role: { $regex: search, $options: "i" } },
          { degree: { $regex: search, $options: "i" } },
        ],
      };
    }
    const members = await Member.find(query).sort({ createdAt: -1 });
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/members/roll/:rollNumber — get member by roll number (MUST be before /:id)
router.get("/roll/:rollNumber", async (req, res) => {
  try {
    const member = await Member.findOne({ rollNumber: req.params.rollNumber });
    if (!member)
      return res.status(404).json({ message: `No member found with roll number "${req.params.rollNumber}"` });
    res.json(member);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/members/:id — get member by MongoDB _id
router.get("/:id", async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    if (!member) return res.status(404).json({ message: "Member not found" });
    res.json(member);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
