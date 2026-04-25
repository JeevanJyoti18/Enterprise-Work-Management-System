const ActivityLog = require('../models/ActivityLog');

const logActivity = async (action, userId, projectId, details) => {
  try {
    await ActivityLog.create({
      action,
      user: userId,
      project: projectId,
      details
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};

module.exports = logActivity;
