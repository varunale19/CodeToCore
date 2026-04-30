const express = require("express");
const Topic = require("../models/Topic");
const DsaQuestion = require("../models/DsaQuestion");
const ExamQuestion = require("../models/ExamQuestion");
const ExamConfig = require("../models/ExamConfig");
const Subject = require("../models/Subject");
const UserSubjectAttempt = require("../models/UserSubjectAttempt");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();

// Temporarily disable authentication for testing
// router.use(auth, requireRole("admin"));

router.post("/topics", async (req, res) => {
  try {
    const { name } = req.body;
    const topic = await Topic.create({ name });
    return res.status(201).json(topic);
  } catch (error) {
    return res.status(400).json({ message: "Failed to create topic", error: error.message });
  }
});

router.get("/topics", async (_req, res) => {
  const topics = await Topic.find().sort({ name: 1 });
  return res.json(topics);
});

router.delete("/topics/:id", async (req, res) => {
  try {
    const topic = await Topic.findByIdAndDelete(req.params.id);
    if (!topic) return res.status(404).json({ message: "Topic not found" });
    
    // Optionally delete all questions associated with this topic
    await DsaQuestion.deleteMany({ topic: req.params.id });
    
    return res.json({ message: "Topic deleted successfully" });
  } catch (error) {
    return res.status(400).json({ message: "Failed to delete topic", error: error.message });
  }
});

router.post("/dsa-questions", async (req, res) => {
  try {
    const { title, topic, difficulty, leetcodeUrl, youtubeUrl } = req.body;
    const question = await DsaQuestion.create({ title, topic, difficulty, leetcodeUrl, youtubeUrl });
    return res.status(201).json(question);
  } catch (error) {
    return res.status(400).json({ message: "Failed to create question", error: error.message });
  }
});

router.post("/dsa-questions/bulk", async (req, res) => {
  try {
    const { questions } = req.body;
    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: "questions array is required" });
    }
    const inserted = await DsaQuestion.insertMany(questions, { ordered: false });
    return res.status(201).json({ count: inserted.length, data: inserted });
  } catch (error) {
    return res.status(400).json({ message: "Bulk insert failed", error: error.message });
  }
});

router.put("/dsa-questions/:id", async (req, res) => {
  try {
    const question = await DsaQuestion.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!question) return res.status(404).json({ message: "Question not found" });
    return res.json(question);
  } catch (error) {
    return res.status(400).json({ message: "Update failed", error: error.message });
  }
});

router.delete("/dsa-questions/:id", async (req, res) => {
  const deleted = await DsaQuestion.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: "Question not found" });
  return res.json({ message: "Question deleted" });
});

router.get("/dsa-questions", async (_req, res) => {
  const questions = await DsaQuestion.find().populate("topic", "name").sort({ createdAt: -1 });
  return res.json(questions);
});

// Subject Management Routes
router.post("/subjects", async (req, res) => {
  try {
    const { name, description } = req.body;
    const subject = await Subject.create({ name, description });
    return res.status(201).json(subject);
  } catch (error) {
    return res.status(400).json({ message: "Failed to create subject", error: error.message });
  }
});

router.get("/subjects", async (_req, res) => {
  try {
    const subjects = await Subject.find().sort({ createdAt: 1 });
    return res.json(subjects);
  } catch (error) {
    return res.status(400).json({ message: "Failed to fetch subjects", error: error.message });
  }
});

router.put("/subjects/:id", async (req, res) => {
  try {
    const { name, description } = req.body;
    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      { name, description },
      { new: true, runValidators: true }
    );
    if (!subject) return res.status(404).json({ message: "Subject not found" });
    return res.json(subject);
  } catch (error) {
    return res.status(400).json({ message: "Failed to update subject", error: error.message });
  }
});

router.delete("/subjects/:id", async (req, res) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);
    if (!subject) return res.status(404).json({ message: "Subject not found" });
    
    // Optionally delete all exam questions for this subject
    await ExamQuestion.deleteMany({ subject: subject.name });
    await ExamConfig.deleteMany({ subject: subject.name });
    
    return res.json({ message: "Subject deleted successfully" });
  } catch (error) {
    return res.status(400).json({ message: "Failed to delete subject", error: error.message });
  }
});

// Public subjects endpoint for all users
router.get("/public-subjects", async (_req, res) => {
  try {
    const subjects = await Subject.find().sort({ createdAt: 1 });
    return res.json(subjects);
  } catch (error) {
    return res.status(400).json({ message: "Failed to fetch subjects", error: error.message });
  }
});

// Exam Topic Management Routes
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

router.post("/exam-topics", async (req, res) => {
  try {
    const { name, subject } = req.body;
    if (!subject) return res.status(400).json({ message: "Subject is required" });
    
    // Create a dummy exam question to store the topic
    await ExamQuestion.create({
      subject: subject,
      topic: name,
      question: `Topic Placeholder: ${name}`,
      options: ["", "", "", ""],
      correctAnswer: 0
    });
    return res.status(201).json({ message: "Topic created" });
  } catch (error) {
    return res.status(400).json({ message: "Failed to create exam topic", error: error.message });
  }
});

router.delete("/exam-topics/:topicName", async (req, res) => {
  try {
    const { topicName } = req.params;
    const { subject } = req.query;
    const decodedTopicName = decodeURIComponent(topicName);
    
    // Delete questions matching this topic (and subject if provided)
    const query = { topic: decodedTopicName };
    if (subject) query.subject = subject;

    const result = await ExamQuestion.deleteMany(query);
    await ExamConfig.deleteMany(query);
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "No questions found with this topic" });
    }
    
    return res.json({ message: "Topic deleted successfully", deletedCount: result.deletedCount });
  } catch (error) {
    return res.status(400).json({ message: "Failed to delete exam topic", error: error.message });
  }
});

router.get("/exam-subjects", async (_req, res) => {
  try {
    const subjects = await ExamQuestion.distinct("subject");
    return res.json(subjects.sort());
  } catch (error) {
    return res.status(400).json({ message: "Failed to fetch subjects", error: error.message });
  }
});

router.post("/exam-questions", async (req, res) => {
  try {
    const question = await ExamQuestion.create(req.body);
    return res.status(201).json(question);
  } catch (error) {
    return res.status(400).json({ message: "Failed to add exam question", error: error.message });
  }
});

router.get("/exam-config", async (req, res) => {
  try {
    const { subject } = req.query;
    const topic = String(req.query.topic || "").trim();
    if (!subject) return res.status(400).json({ message: "subject is required" });

    const config = await ExamConfig.findOne({ subject: String(subject).trim(), topic });
    if (!config) {
      return res.json({ subject, topic, secondsPerQuestion: 20, isDefault: true });
    }
    return res.json(config);
  } catch (error) {
    return res.status(400).json({ message: "Failed to fetch exam config", error: error.message });
  }
});

router.post("/exam-config", async (req, res) => {
  try {
    const { subject, secondsPerQuestion } = req.body;
    const topic = String(req.body.topic || "").trim();

    if (!subject) return res.status(400).json({ message: "subject is required" });
    if (!secondsPerQuestion) return res.status(400).json({ message: "secondsPerQuestion is required" });

    const updated = await ExamConfig.findOneAndUpdate(
      { subject: String(subject).trim(), topic },
      { subject: String(subject).trim(), topic, secondsPerQuestion: Number(secondsPerQuestion) },
      { new: true, upsert: true, runValidators: true }
    );
    return res.json(updated);
  } catch (error) {
    return res.status(400).json({ message: "Failed to save exam config", error: error.message });
  }
});

router.get("/exam-questions", async (_req, res) => {
  try {
    const questions = await ExamQuestion.find().sort({ createdAt: -1 });
    return res.json(questions);
  } catch (error) {
    return res.status(400).json({ message: "Failed to fetch exam questions", error: error.message });
  }
});

router.delete("/exam-questions/:id", async (req, res) => {
  try {
    const question = await ExamQuestion.findByIdAndDelete(req.params.id);
    if (!question) return res.status(404).json({ message: "Question not found" });
    return res.json({ message: "Question deleted successfully" });
  } catch (error) {
    return res.status(400).json({ message: "Failed to delete question", error: error.message });
  }
});

// Analytics API endpoints
router.get("/analytics/user-counts", async (req, res) => {
  try {
    // Get all subjects
    const subjects = await Subject.find();
    
    // Get user subject attempts grouped by subject
    const subjectAttempts = await UserSubjectAttempt.aggregate([
      {
        $group: {
          _id: "$subjectId",
          subjectName: { $first: "$subjectName" },
          userCount: { $sum: 1 }
        }
      }
    ]);
    
    // Create subjects object with user counts
    const subjectsData = {};
    subjects.forEach(subject => {
      const attempt = subjectAttempts.find(a => a._id.toString() === subject._id.toString());
      subjectsData[subject.name] = attempt ? attempt.userCount : 0;
    });
    
    // Get total unique users
    const totalUsers = await UserSubjectAttempt.distinct("userId");
    
    return res.json({
      subjects: subjectsData,
      topics: {}, // Can be implemented later for topic-wise analytics
      totalUsers: totalUsers.length
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return res.status(500).json({ message: "Failed to fetch analytics", error: error.message });
  }
});

// Track user subject attempt
router.post("/analytics/track-attempt", async (req, res) => {
  try {
    const { userId, subjectId, subjectName, topicId } = req.body;
    
    if (!userId || !subjectId || !subjectName) {
      return res.status(400).json({ message: "userId, subjectId, and subjectName are required" });
    }
    
    // Check if user has already attempted this subject
    let attempt = await UserSubjectAttempt.findOne({ userId, subjectId });
    
    if (attempt) {
      // Update existing attempt
      attempt.lastAttemptAt = new Date();
      attempt.totalAttempts += 1;
      
      // Add topic if not already tracked
      if (topicId && !attempt.topicsAttempted.includes(topicId)) {
        attempt.topicsAttempted.push(topicId);
      }
      
      await attempt.save();
    } else {
      // Create new attempt record
      attempt = await UserSubjectAttempt.create({
        userId,
        subjectId,
        subjectName,
        topicsAttempted: topicId ? [topicId] : [],
        totalAttempts: 1
      });
    }
    
    return res.json({ 
      message: "Attempt tracked successfully",
      isFirstAttempt: attempt.totalAttempts === 1
    });
  } catch (error) {
    console.error("Track attempt error:", error);
    return res.status(500).json({ message: "Failed to track attempt", error: error.message });
  }
});

module.exports = router;
