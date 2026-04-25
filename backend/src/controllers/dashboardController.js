const Task = require('../models/Task');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const Project = require('../models/Project');

const getDashboardStats = async (req, res) => {
  try {
    // FAIL-SAFE: Normalize role to lowercase
    const userRole = req.user?.role ? req.user.role.toLowerCase() : 'unknown';
    let taskQuery = {};
    let activeTasks = 0, completedTasks = 0, pendingReview = 0, totalProjects = 0;

    if (userRole === 'employee') {
      taskQuery = { assignee: req.user._id };
    } else if (userRole === 'manager') {
      // Find subordinates
      const subordinates = await User.find({ managerId: req.user._id }).select('_id');
      const subordinateIds = subordinates.map(sub => sub._id);
      // Include the manager themselves
      const relevantUserIds = [...subordinateIds, req.user._id];
      taskQuery = { assignee: { $in: relevantUserIds } };
    } else if (userRole === 'admin') {
      taskQuery = {}; // All tasks
    }

    const tasks = await Task.find(taskQuery);
    
    let taskDistribution = { Bugs: 0, Features: 0, Improvements: 0 };
    let velocityByDay = { Mon: { new: 0, completed: 0 }, Tue: { new: 0, completed: 0 }, Wed: { new: 0, completed: 0 }, Thu: { new: 0, completed: 0 }, Fri: { new: 0, completed: 0 }, Sat: { new: 0, completed: 0 }, Sun: { new: 0, completed: 0 } };

    const today = new Date();
    const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    tasks.forEach(task => {
      // Active Tasks: To Do or In Progress
      if (task.status === 'To Do' || task.status === 'In Progress') {
        activeTasks++;
      } 
      // Pending Review: In Review
      else if (task.status === 'In Review') {
        pendingReview++;
      }
      // Completed: Done
      else if (task.status === 'Done') {
        completedTasks++;
      }

      // Distribution
      if (task.type === 'Bug') taskDistribution.Bugs++;
      else if (task.type === 'Feature') taskDistribution.Features++;
      else if (task.type === 'Improvement') taskDistribution.Improvements++;

      // Velocity (simple week mapping based on createdAt/updatedAt)
      if (new Date(task.createdAt) > oneWeekAgo) {
        const day = new Date(task.createdAt).toLocaleDateString('en-US', { weekday: 'short' });
        if (velocityByDay[day]) velocityByDay[day].new++;
      }
      if (task.status === 'Done' && new Date(task.updatedAt) > oneWeekAgo) {
        const day = new Date(task.updatedAt).toLocaleDateString('en-US', { weekday: 'short' });
        if (velocityByDay[day]) velocityByDay[day].completed++;
      }
    });

    let projectQuery = {};
    if (userRole === 'employee' || userRole === 'manager') {
      // STRICT EXPLICIT PROJECT ISOLATION: must be in members array
      projectQuery = { members: req.user._id };
    } else if (userRole === 'admin') {
      projectQuery = {};
    }
    totalProjects = await Project.countDocuments(projectQuery);

    // Strict weighted progress math (case-sensitive status strings)
    const statusWeights = {
      'To Do': 0,
      'In Progress': 1,
      'In Review': 2,
      'Done': 3,
    };

    const projects = await Project.find(projectQuery).select('name description status progress owner members dueDate');
    const projectsWithProgress = await Promise.all(
      projects.map(async (project) => {
        // Team-walled progress scoping:
        const scopedTaskQuery = { project: project._id };
        
        // FAIL-SAFE: Using the normalized userRole here as well
        if (userRole === 'employee') {
          scopedTaskQuery.assignee = req.user._id;
        } else if (userRole === 'manager') {
          const subordinates = await User.find({ managerId: req.user._id }).select('_id');
          // Add 'null' to allow Managers to see unassigned tasks in the progress calculation
          const allowedAssignees = [...subordinates.map(sub => sub._id), req.user._id, null];
          scopedTaskQuery.assignee = { $in: allowedAssignees };
        } // Admin sees all tasks in the project

        const projectTasks = await Task.find(scopedTaskQuery).select('status');
        const totalTasks = projectTasks.length;
        if (totalTasks === 0) {
          const pObj = project.toObject();
          pObj.progress = 0;
          return pObj;
        }

        const currentPoints = projectTasks.reduce(
          (acc, task) => acc + (statusWeights[task.status] || 0),
          0
        );
        const maxPoints = totalTasks * 3;
        const progress = Math.round((currentPoints / maxPoints) * 100);

        const pObj = project.toObject();
        pObj.progress = progress;
        return pObj;
      })
    );

    // Format for charts
    const formattedDistribution = [
      { name: 'Features', value: taskDistribution.Features || 0, color: '#8b5cf6' },
      { name: 'Bugs', value: taskDistribution.Bugs || 0, color: '#f43f5e' },
      { name: 'Improvements', value: taskDistribution.Improvements || 0, color: '#10b981' }
    ];
    
    // Calculate total for percentages
    const totalDist = formattedDistribution.reduce((acc, curr) => acc + curr.value, 0);
    const chartDistribution = formattedDistribution.map(item => ({
      ...item,
      value: totalDist > 0 ? Math.round((item.value / totalDist) * 100) : 0
    }));

    const formattedVelocity = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => ({
      name: day,
      completed: velocityByDay[day].completed,
      new: velocityByDay[day].new
    }));

    res.status(200).json({
      activeTasks,
      completedTasks,
      pendingReview,
      totalProjects,
      projects: projectsWithProgress,
      taskDistribution: chartDistribution,
      taskVelocity: formattedVelocity
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

const getRecentActivity = async (req, res) => {
  try {
    // FAIL-SAFE: Normalize role to lowercase for Activity Feed isolation
    const userRole = req.user?.role ? req.user.role.toLowerCase() : 'unknown';
    let query = {};
    
    if (userRole === 'employee') {
      query = { user: req.user._id };
    } else if (userRole === 'manager') {
      const subordinates = await User.find({ managerId: req.user._id }).select('_id');
      const relevantUserIds = [...subordinates.map(sub => sub._id), req.user._id];
      query = { user: { $in: relevantUserIds } };
    } else if (userRole === 'admin') {
      query = {}; 
    }
    
    // Fetch last 10 activities, newest first
    const logs = await ActivityLog.find(query)
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('user', 'name avatarUrl')
      .populate('project', 'name');
      
    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

module.exports = { getDashboardStats, getRecentActivity };