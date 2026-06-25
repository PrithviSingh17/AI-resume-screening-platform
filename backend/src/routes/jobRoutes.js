const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createJob,
  getAllJobs,
  getJobById,
  deleteJob,
} = require("../controllers/jobController");

router.post("/", protect, createJob);

router.get("/", protect, getAllJobs);

router.get("/:id", protect, getJobById);

router.delete("/:id", protect, deleteJob);

module.exports = router;