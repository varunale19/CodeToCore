const mongoose = require('mongoose');

const UserSubjectAttemptSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  subjectName: {
    type: String,
    required: true
  },
  firstAttemptAt: {
    type: Date,
    default: Date.now
  },
  lastAttemptAt: {
    type: Date,
    default: Date.now
  },
  topicsAttempted: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic'
  }],
  totalAttempts: {
    type: Number,
    default: 1
  }
});

// Compound index to ensure one record per user per subject
UserSubjectAttemptSchema.index({ userId: 1, subjectId: 1 }, { unique: true });

module.exports = mongoose.model('UserSubjectAttempt', UserSubjectAttemptSchema);
