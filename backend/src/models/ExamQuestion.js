const mongoose = require("mongoose");

const examQuestionSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: true,
      trim: true
    },
    topic: {
      type: String,
      required: false,
      trim: true
    },
    question: { type: String, required: true, trim: true },
    options: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 4,
        message: "Exactly 4 options are required"
      }
    },
    correctAnswer: { type: Number, required: true, min: 0, max: 3 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("ExamQuestion", examQuestionSchema);
