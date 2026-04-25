const express = require('express');
const { protect } = require('../middlewares/authMiddleware');
const { getDashboardStats, getRecentActivity } = require('../controllers/dashboardController');

const router = express.Router();

router.get('/stats', protect, getDashboardStats);
router.get('/activity', protect, getRecentActivity);

module.exports = router;
