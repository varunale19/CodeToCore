const express = require("express");
const Subject = require("../models/Subject");
const ExamQuestion = require("../models/ExamQuestion");

const router = express.Router();

// Public endpoints that don't require authentication
router.get("/subjects", async (_req, res) => {
  try {
    const subjects = await Subject.find().sort({ createdAt: 1 }).lean();
    
    const subjectsWithCounts = await Promise.all(subjects.map(async (subj) => {
      const qCount = await ExamQuestion.countDocuments({ subject: subj.name });
      const tCount = (await ExamQuestion.distinct("topic", { subject: subj.name })).length;
      return { ...subj, questionsCount: qCount, topicsCount: tCount };
    }));
    
    return res.json(subjectsWithCounts);
  } catch (error) {
    return res.status(400).json({ message: "Failed to fetch subjects", error: error.message });
  }
});

router.get("/topics/:subject", async (req, res) => {
  try {
    const { subject } = req.params;
    const decodedSubject = decodeURIComponent(subject);
    
    const topicsAgg = await ExamQuestion.aggregate([
      { $match: { subject: decodedSubject } },
      { $group: { _id: "$topic", qCount: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    
    let totalQuestions = 0;
    const topicsData = topicsAgg.map(t => {
      totalQuestions += t.qCount;
      return {
        name: t._id || "General Topics",
        qCount: t.qCount,
        time: `~${Math.ceil(t.qCount * 1.2)} min`
      };
    });
    
    topicsData.push({
      name: "Complete Subject Exam",
      qCount: totalQuestions,
      time: `~${Math.ceil(totalQuestions * 1.2)} min`
    });
    
    return res.json(topicsData);
  } catch (error) {
    return res.status(400).json({ message: "Failed to fetch topics", error: error.message });
  }
});

router.get("/exam-topics", async (_req, res) => {
  try {
    const topics = await ExamQuestion.aggregate([
      { $group: { _id: { topic: "$topic", subject: "$subject" } } },
      { $project: { _id: 0, topic: "$_id.topic", subject: "$_id.subject" } },
      { $sort: { subject: 1, topic: 1 } }
    ]);
    return res.json(topics);
  } catch (error) {
    return res.status(400).json({ message: "Failed to fetch exam topics", error: error.message });
  }
});

module.exports = router;
