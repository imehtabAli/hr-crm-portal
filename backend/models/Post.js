const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    visibility: {
      type: String,
      enum: ['ALL', 'SPECIFIC', 'EXCLUDE'],
      default: 'ALL'
    },
    targetConsultancies: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Consultancy'
      }
    ],
    hiddenConsultancies: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Consultancy'
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Post', postSchema);