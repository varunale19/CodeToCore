const mongoose = require("mongoose");

const dsaQuestionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    topic: { type: mongoose.Schema.Types.ObjectId, ref: "Topic", required: true },
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], required: true },
    leetcodeUrl: { type: String, trim: true, default: "" },
    youtubeUrl: { type: String, trim: true, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("DsaQuestion", dsaQuestionSchema);
