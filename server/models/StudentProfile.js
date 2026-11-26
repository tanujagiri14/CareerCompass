const mongoose = require('mongoose');

const certificationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  issuer: { type: String, default: '' },
  year: { type: String, default: '' },
  credentialUrl: { type: String, default: '' }
}, { _id: false });

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  technologies: [{ type: String }],
  link: { type: String, default: '' }
}, { _id: false });

const studentProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  rollNumber: {
    type: String,
    trim: true,
    default: ''
  },
  college: {
    type: String,
    trim: true,
    default: ''
  },
  department: {
    type: String,
    trim: true,
    default: ''
  },
  academicYear: {
    type: String,
    default: '4th Year / Final Year'
  },
  marksOrCGPA: {
    type: Number,
    min: 0,
    max: 10,
    default: null
  },
  phone: {
    type: String,
    trim: true,
    default: ''
  },
  bio: {
    type: String,
    default: ''
  },
  skills: [{
    type: String,
    trim: true
  }],
  certifications: [certificationSchema],
  projects: [projectSchema],
  resumeUrl: {
    type: String,
    default: ''
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate profile completion percentage helper
studentProfileSchema.methods.getCompletionPercentage = function() {
  const fields = [
    this.rollNumber,
    this.college,
    this.department,
    this.academicYear,
    this.marksOrCGPA,
    this.phone,
    this.skills && this.skills.length > 0 ? 'skills' : null,
    this.resumeUrl,
    this.projects && this.projects.length > 0 ? 'projects' : null
  ];

  const completed = fields.filter(val => val !== null && val !== undefined && val !== '').length;
  return Math.round((completed / fields.length) * 100);
};

module.exports = mongoose.model('StudentProfile', studentProfileSchema);
