const express = require('express');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const { getTasksByProject, createTask, updateTaskStatus, addTaskComment } = require('../controllers/taskController');

const router = express.Router();

router.get('/project/:projectId', protect, getTasksByProject);
router.post('/', protect, createTask);
router.put('/:id/status', protect, authorize('Admin', 'Manager', 'Employee'), updateTaskStatus);
router.post('/:id/comments', protect, addTaskComment);

module.exports = router;
