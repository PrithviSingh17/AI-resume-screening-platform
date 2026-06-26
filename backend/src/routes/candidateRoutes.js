const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const upload = require("../services/uploadService");

const {
  uploadCandidate,
  getCandidates,
  getCandidateById
} = require("../controllers/candidateController");

router.post(
  "/upload",
  protect,
  upload.single("resume"),
  uploadCandidate
);

router.get(
  "/",
  protect,
  getCandidates,
);
router.get(
  "/:id",
  protect,
  getCandidateById
);

module.exports = router;