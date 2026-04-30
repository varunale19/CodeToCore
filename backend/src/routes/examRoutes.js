const express = require("express");
const ExamQuestion = require("../models/ExamQuestion");
const ExamConfig = require("../models/ExamConfig");
const ExamProgress = require("../models/ExamProgress");
const ExamHistory = require("../models/ExamHistory");
const { auth } = require("../middleware/auth");

const router = express.Router();
router.use(auth);

router.get("/subjects", async (_req, res) => {
  return res.json(["DBMS", "Operating System", "Computer Networks", "SQL"]);
});

router.get("/topics/:subject", async (req, res) => {
  try {
    const { subject } = req.params;
    const decodedSubject = decodeURIComponent(subject);
    
    // Get all unique topics for this subject
    const topics = await ExamQuestion.distinct("topic", { subject: decodedSubject });
    
    // Sort topics alphabetically and add "Complete Subject Exam" at the end
    const sortedTopics = [...topics.sort()];
    sortedTopics.push("Complete Subject Exam");
    
    return res.json(sortedTopics);
  } catch (error) {
    return res.status(400).json({ message: "Failed to fetch topics", error: error.message });
  }
});

router.get("/questions/:subject", async (req, res) => {
  const subject = decodeURIComponent(req.params.subject);
  const topic = req.query.topic ? decodeURIComponent(req.query.topic) : null;
  
  let query = { subject };
  if (topic && topic !== "Complete Subject Exam") {
    query.topic = topic;
  }
  
  const questions = await ExamQuestion.find(query).select("-correctAnswer");
  return res.json(questions);
});

router.get("/config/:subject", async (req, res) => {
  try {
    const subject = decodeURIComponent(req.params.subject);
    const topic = req.query.topic ? decodeURIComponent(req.query.topic) : "";
    const normalizedTopic = topic === "Complete Subject Exam" ? "" : topic;

    const config = await ExamConfig.findOne({ subject, topic: normalizedTopic });
    return res.json({
      subject,
      topic: normalizedTopic,
      secondsPerQuestion: config?.secondsPerQuestion || 20
    });
  } catch (error) {
    return res.status(400).json({ message: "Failed to fetch exam config", error: error.message });
  }
});

router.post("/submit/:subject", async (req, res) => {
  const subject = decodeURIComponent(req.params.subject);
  const { answers, topic } = req.body;
  if (!answers || typeof answers !== "object") {
    return res.status(400).json({ message: "answers object is required" });
  }

  const query = { subject };
  if (topic && topic !== "Complete Subject Exam") {
    query.topic = topic;
  }
  const questions = await ExamQuestion.find(query);
  let score = 0;

  const details = questions.map((q) => {
    const id = q._id.toString();
    const picked = answers[id];
    const pickedIndex = picked === undefined ? null : Number(picked);
    const correctIndex = q.correctAnswer;
    const isCorrect = pickedIndex !== null && pickedIndex === correctIndex;
    if (isCorrect) {
      score += 1;
      // Asynchronously record success for this question
      ExamProgress.findOneAndUpdate(
        { user: req.user.userId, question: id },
        { $set: { solved: true } },
        { upsert: true }
      ).exec().catch(() => {});
    }

    return {
      id,
      subject: q.subject,
      topic: q.topic || "",
      question: q.question,
      options: q.options,
      correctAnswer: correctIndex,
      pickedAnswer: pickedIndex
    };
  });

  const total = questions.length;
  const percentage = total ? Number(((score / total) * 100).toFixed(2)) : 0;
  const correct = score;
  const skipped = details.filter((d) => d.pickedAnswer === null).length;
  const wrong = total - correct - skipped;

  const result = {
    score,
    total,
    percentage,
    correct,
    wrong,
    skipped,
    details
  };

  // Save to ExamHistory
  await ExamHistory.create({
    userId: req.user.userId,
    subject: subject,
    topic: topic && topic !== "Complete Subject Exam" ? topic : null,
    score: score,
    total: total,
    percentage: percentage
  }).catch(e => console.error("Failed to save exam history:", e));

  return res.json(result);
});

router.get("/history", async (req, res) => {
  try {
    const history = await ExamHistory.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    return res.json(history);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch exam history", error: error.message });
  }
});

router.get("/progress/overall", async (req, res) => {
  try {
    const total = await ExamQuestion.countDocuments();
    const progressRows = await ExamProgress.find({ user: req.user.userId, solved: true });
    const solved = progressRows.length;
    const percentage = total ? Number(((solved / total) * 100).toFixed(2)) : 0;
    return res.json({ solved, total, percentage });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch exam progress", error: error.message });
  }
});

module.exports = router;
