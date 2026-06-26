const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getDashboardSummary, 
  getDashboardAnalytics
} = require("../controllers/dashboardController");

router.get("/summary", protect, getDashboardSummary);
router.get(
    "/analytics",
    protect,
    getDashboardAnalytics
);
module.exports = router;