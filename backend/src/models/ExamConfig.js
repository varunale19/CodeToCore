const mongoose = require("mongoose");

const examConfigSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: true,
      trim: true
    },
    topic: {
      type: String,
      default: "",
      trim: true
    },
    secondsPerQuestion: {
      type: Number,
      required: true,
      min: 5,
      max: 300,
      default: 20
    }
  },
  { timestamps: true }
);

examConfigSchema.index({ subject: 1, topic: 1 }, { unique: true });

module.exports = mongoose.model("ExamConfig", examConfigSchema);
