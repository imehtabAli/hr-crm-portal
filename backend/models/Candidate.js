const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, default: '', lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    skills: { type: [String], default: [] },
    experience: { type: String, default: '0 years', trim: true },
    currentLocation: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['NEW', 'SCREENING', 'INTERVIEW', 'SELECTED', 'REJECTED'],
      default: 'NEW'
    },
    consultancyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Consultancy',
      required: true
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Candidate', candidateSchema);