const mongoose = require('mongoose');

const institutionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Institution name is required'],
    trim: true,
    unique: true
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  country: {
    type: String,
    default: 'India'
  },
  website: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  ranking: {
    type: String,
    default: 'Top Tier'
  },
  logo: {
    type: String,
    default: ''
  },
  accreditation: {
    type: String,
    default: 'NAAC A++ / NIRF Top 10'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Institution', institutionSchema);
