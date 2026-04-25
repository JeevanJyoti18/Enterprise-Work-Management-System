const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Please add a project name'],
    trim: true
  },
  description: { 
    type: String,
    required: [true, 'Please add a project description']
  },
  owner: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  members: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],
  status: { 
    type: String, 
    enum: ['Planning', 'Active', 'Completed', 'On Hold'], 
    default: 'Planning' 
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  tags: [{
    type: String
  }],
  isArchived: {
    type: Boolean,
    default: false
  },
  dueDate: { 
    type: Date 
  }
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

// Method to calculate dynamic progress based on linked tasks
projectSchema.methods.calculateProgress = async function() {
  const Task = mongoose.model('Task');
  const tasks = await Task.find({ project: this._id }).select('status');
  const totalTasks = tasks.length;
  if (totalTasks === 0) return 0;

  const weights = {
    'To Do': 0,
    'In Progress': 1,
    'In Review': 2,
    'Done': 3,
  };

  const maxPossiblePoints = totalTasks * 3;
  const currentPoints = tasks.reduce((sum, t) => sum + (weights[t.status] ?? 0), 0);

  return Math.round((currentPoints / maxPossiblePoints) * 100);
};

module.exports = mongoose.model('Project', projectSchema);
