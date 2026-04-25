const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  action: { 
    type: String, 
    required: true,
    enum: ['CREATED_PROJECT', 'COMPLETED_TASK', 'COMMENTED', 'SYSTEM_ALERT']
  },
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User'
  },
  project: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project' 
  },
  details: { 
    type: String, 
    required: true 
  }
}, { timestamps: true });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
