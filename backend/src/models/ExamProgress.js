const mongoose = require("mongoose");

const examProgressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    question: { type: mongoose.Schema.Types.ObjectId, ref: "ExamQuestion", required: true },
    solved: { type: Boolean, default: false }
  },
  { timestamps: true }
);

examProgressSchema.index({ user: 1, question: 1 }, { unique: true });

module.exports = mongoose.model("ExamProgress", examProgressSchema);
