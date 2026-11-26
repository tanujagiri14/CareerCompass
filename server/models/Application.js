const mongoose = require('mongoose');

const applicationTimelineSchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['Pending', 'Under Review', 'Shortlisted', 'Rejected', 'Selected'],
    required: true
  },
  note: {
    type: String,
    default: ''
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { _id: false });

const applicationSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  appliedAt: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['Pending', 'Under Review', 'Shortlisted', 'Rejected', 'Selected'],
    default: 'Pending'
  },
  coverLetter: {
    type: String,
    default: ''
  },
  resumeSnapshotUrl: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    default: ''
  },
  timeline: [applicationTimelineSchema],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Ensure a student can only apply once to a specific job
applicationSchema.index({ studentId: 1, jobId: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
