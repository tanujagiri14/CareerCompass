const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  institutionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution',
    required: [true, 'Institution reference is required']
  },
  courseName: {
    type: String,
    required: [true, 'Course name is required'],
    trim: true
  },
  specialization: {
    type: String,
    default: 'General'
  },
  degreeType: {
    type: String,
    enum: ['Master of Science', 'M.Tech', 'MBA', 'PhD', 'Postgraduate Diploma', 'Dual Degree', 'Other'],
    default: 'Master of Science'
  },
  duration: {
    type: String,
    default: '2 Years'
  },
  eligibility: {
    minCGPA: {
      type: Number,
      default: 6.5
    },
    qualification: {
      type: String,
      default: 'Bachelor degree in relevant discipline'
    },
    details: {
      type: String,
      default: ''
    }
  },
  fees: {
    type: String,
    default: 'Consult institution website'
  },
  entranceExam: {
    type: String,
    default: 'GATE / GRE / Direct'
  },
  admissionDeadline: {
    type: Date
  },
  websiteUrl: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Open', 'Closing Soon', 'Closed'],
    default: 'Open'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

courseSchema.index({ courseName: 'text', specialization: 'text' });

module.exports = mongoose.model('Course', courseSchema);
