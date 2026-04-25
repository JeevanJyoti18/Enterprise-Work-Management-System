const Task = require('../models/Task');
const Project = require('../models/Project');
const User = require('../models/User');
const logActivity = require('../utils/activityLogger');

const getTasksByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    // FAIL-SAFE: Normalize role to lowercase to prevent string mismatch bugs
    const role = req.user?.role ? req.user.role.toLowerCase() : 'unknown';
    const userId = req.user._id;

    let query = { project: projectId };

    if (role === 'employee') {
      // Employees ONLY see their own tasks
      query.assignee = userId;
    } else if (role === 'manager') {
      // Managers ONLY see tasks assigned to them, their direct subordinates, OR unassigned tasks
      const myTeam = await User.find({ managerId: userId }).select('_id');
      const allowedAssignees = [...myTeam.map(u => u._id), userId, null]; 
      query.assignee = { $in: allowedAssignees };
    }
    // Admin sees all tasks, so no assignee filter is added

    const tasks = await Task.find(query)
      .populate('assignee', 'name email avatarUrl')
      .populate('project', 'name');

    res.status(200).json(tasks);
  } catch (error) {
    console.error('[Task Fetch Error]:', error);
    res.status(500).json({ message: 'Server Error fetching tasks' });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, project, assignee, type, priority, timeEstimate, status } = req.body;
    
    if (!title || !project || !type) {
      return res.status(400).json({ message: 'Please provide title, project, and type' });
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignee: assignee || null,
      type,
      priority,
      timeEstimate,
      status: status || 'To Do'
    });

    // Recalculate project progress
    const proj = await Project.findById(project);
    if (proj) {
      proj.progress = await proj.calculateProgress();
      await proj.save();
    }

    await logActivity(
      'CREATED_PROJECT', 
      req.user._id,
      project,
      `Created task: ${title}`
    );

    const populatedTask = await Task.findById(task._id).populate('assignee', 'name avatarUrl role');

    // 👇 REAL-TIME SYNC: Global dashboard update signal
    const ioForDashboard = req.app.get('io') || { emit: () => {} };
    ioForDashboard.emit('dashboard_update');

    // WEBSOCKET: Broadcast task creation to all users viewing this project
    try {
      const io = req.app.get('io');
      if (io) {
        console.log(`[Task Controller] → Broadcasting 'task_created' to project room: ${project}`);
        io.to(project).emit('task_created', {
          task: populatedTask,
          createdBy: req.user._id,
          timestamp: new Date().toISOString()
        });
      }
    } catch (socketError) {
      console.warn(`[Task Controller] ⚠ Could not broadcast task_created event:`, socketError.message);
    }

    res.status(201).json(populatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

const updateTaskStatus = async (req, res) => {
  try {
    const { status, order } = req.body;
    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // FAIL-SAFE: Normalize role to lowercase
    const role = req.user?.role ? req.user.role.toLowerCase() : 'unknown';
    const isEmployee = role === 'employee';
    const isManagerOrAdmin = role === 'manager' || role === 'admin';

    if (!isManagerOrAdmin && !isEmployee) {
      return res.status(403).json({ message: 'Not authorized to update task status' });
    }

    // Employee rules:
    if (isEmployee) {
      if (status === 'Done') {
        return res.status(403).json({
          message: 'Only Managers can approve and mark tasks as Done.'
        });
      }

      const allowedEmployeeStatuses = new Set(['To Do', 'In Progress', 'In Review']);
      if (!allowedEmployeeStatuses.has(status)) {
        return res.status(403).json({ message: 'Employees are not allowed to move tasks to this status.' });
      }

      const userId = req.user._id?.toString();
      const isAssignee = task.assignee && task.assignee.toString() === userId;

      let isProjectMember = false;
      const project = await Project.findById(task.project).select('owner members');
      if (project) {
        const isOwner = project.owner && project.owner.toString() === userId;
        const isMember = Array.isArray(project.members) && project.members.some(m => m.toString() === userId);
        isProjectMember = isOwner || isMember;
      }

      if (!isAssignee && !isProjectMember) {
        return res.status(403).json({
          message: 'Employees can only update tasks assigned to them or within projects they are a member of.'
        });
      }
    }

    const previousStatus = task.status;
    task.status = status;
    if (typeof order === 'number') {
      task.order = order;
    }
    await task.save();

    // 👇 REAL-TIME SYNC: Global dashboard update signal
    const ioForDashboard = req.app.get('io') || { emit: () => {} };
    ioForDashboard.emit('dashboard_update');

    if (status === 'Done') {
      await logActivity(
        'COMPLETED_TASK',
        req.user._id,
        task.project,
        `Completed task: ${task.title}`
      );
    }

    const updatedTask = await Task.findById(task._id).populate('assignee', 'name avatarUrl role');

    // WEBSOCKET: Broadcast task status update to all users viewing this project
    try {
      const io = req.app.get('io');
      if (io) {
        console.log(`[Task Controller] → Broadcasting 'task_updated' to project room: ${task.project}`);
        io.to(task.project.toString()).emit('task_updated', {
          task: updatedTask,
          updatedBy: req.user._id,
          previousStatus,
          timestamp: new Date().toISOString()
        });
      }
    } catch (socketError) {
      console.warn(`[Task Controller] ⚠ Could not broadcast task_updated event:`, socketError.message);
    }

    res.status(200).json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

const addTaskComment = async (req, res) => {
  try {
    const { content } = req.body;
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.comments.push({
      user: req.user._id,
      content
    });
    await task.save();

    await logActivity(
      'COMMENTED',
      req.user._id,
      task.project,
      `Commented on task: ${task.title}`
    );

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

module.exports = { getTasksByProject, createTask, updateTaskStatus, addTaskComment };