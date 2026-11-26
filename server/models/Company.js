const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    unique: true
  },
  description: {
    type: String,
    default: ''
  },
  industry: {
    type: String,
    default: 'Information Technology'
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  website: {
    type: String,
    default: ''
  },
  contactEmail: {
    type: String,
    trim: true
  },
  logo: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Company', companySchema);
