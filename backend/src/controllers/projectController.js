const Project = require('../models/Project');
const Task = require('../models/Task');
const logActivity = require('../utils/activityLogger');

const createProject = async (req, res) => {
  try {
    const { name, description, members, dueDate } = req.body;
    
    // Check RBAC - only Admins and Managers can create projects
    if (req.user.role === 'Employee') {
      return res.status(403).json({ message: 'Employees are not authorized to create projects' });
    }

    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
      members: members || [],
      dueDate
    });

    // Log Activity
    await logActivity(
      'CREATED_PROJECT',
      req.user._id,
      project._id,
      `Created project: ${project.name}`
    );

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

const getProjects = async (req, res) => {
  try {
    const role = req.user?.role || 'unknown';
    const userId = req.user._id;

    let query = {};

    if (role === 'Employee') {
      // LOOSENED ISOLATION FOR EMPLOYEES:
      // Employee sees a project if they are in the members array OR if they have a task assigned to them
      const myTasks = await Task.find({ assignee: userId }).select('project');
      const assignedProjectIds = myTasks.map(t => t.project);

      console.log(`[Project Fetch] Employee ${userId} has tasks in projects:`, assignedProjectIds);

      query.$or = [
        { members: userId },
        { _id: { $in: assignedProjectIds } }
      ];
    } else if (role === 'Manager') {
      // STRICT ISOLATION FOR MANAGERS:
      // Managers only see projects where they are explicitly in the members array
      query.members = userId;
      console.log(`[Project Fetch] Manager ${userId} requesting projects where members include them`);
    } else if (role === 'Admin') {
      // FULL ACCESS FOR ADMINS:
      // Admins see all projects (empty query)
      console.log(`[Project Fetch] Admin ${userId} requesting all projects`);
    }

    const projects = await Project.find(query)
      .populate('owner', 'name email')
      .populate('members', 'name email role');

    console.log(`[Project Fetch] Returned ${projects.length} projects for ${role}`);

    res.status(200).json(projects);
  } catch (error) {
    console.error('[Project Fetch Error]:', error);
    res.status(500).json({ message: 'Error fetching projects' });
  }
};

module.exports = { createProject, getProjects };
