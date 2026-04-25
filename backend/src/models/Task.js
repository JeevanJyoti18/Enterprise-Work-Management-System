const mongoose = require('mongoose');

const attachmentSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, required: true },
  filename: { type: String, required: true }
}, { timestamps: true });

const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true }
}, { timestamps: true });

const taskSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: [true, 'Please add a task title'],
    trim: true
  },
  description: { 
    type: String 
  },
  project: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project', 
    required: true 
  },
  assignee: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  type: { 
    type: String, 
    enum: ['Bug', 'Feature', 'Improvement'], 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['To Do', 'In Progress', 'In Review', 'Done'], 
    default: 'To Do' 
  },
  priority: { 
    type: String, 
    enum: ['Low', 'Medium', 'High', 'Urgent'], 
    default: 'Medium' 
  },
  timeEstimate: { 
    type: Number, // in hours
    min: 0 
  },
  tags: [{
    type: String
  }],
  dueDate: { 
    type: Date 
  },
  attachments: [attachmentSchema],
  comments: [commentSchema],
  order: { 
    type: Number, 
    default: 0 
  } // Used for maintaining order in the Kanban board
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
