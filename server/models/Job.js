const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: [true, 'Associated company is required']
  },
  location: {
    type: String,
    required: [true, 'Job location is required'],
    trim: true
  },
  employmentType: {
    type: String,
    enum: ['Full-time', 'Internship', 'Contract', 'Part-time'],
    default: 'Full-time'
  },
  salaryRange: {
    type: String,
    default: 'Not specified'
  },
  description: {
    type: String,
    required: [true, 'Job description is required']
  },
  requiredSkills: [{
    type: String,
    trim: true
  }],
  eligibilityCriteria: {
    minCGPA: {
      type: Number,
      default: 0
    },
    allowedDepartments: [{
      type: String,
      trim: true
    }],
    minQualification: {
      type: String,
      default: 'B.Tech / B.E. / MCA / M.Tech'
    },
    experience: {
      type: String,
      default: 'Fresher (0 - 1 years)'
    }
  },
  vacancies: {
    type: Number,
    default: 1
  },
  applicationDeadline: {
    type: Date,
    required: [true, 'Application deadline is required']
  },
  status: {
    type: String,
    enum: ['Active', 'Closed', 'Archived'],
    default: 'Active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for search queries
jobSchema.index({ title: 'text', description: 'text', location: 'text', requiredSkills: 'text' });

module.exports = mongoose.model('Job', jobSchema);
