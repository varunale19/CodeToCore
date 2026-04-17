const express = require("express");
const Topic = require("../models/Topic");
const DsaQuestion = require("../models/DsaQuestion");
const UserProgress = require("../models/UserProgress");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

router.get("/topics", async (_req, res) => {
  const topics = await Topic.find().sort({ createdAt: 1 });
  return res.json(topics);
});

router.get("/topics-with-progress", async (req, res) => {
  const topics = await Topic.find().sort({ createdAt: 1 });
  const rows = [];

  for (const topic of topics) {
    const questions = await DsaQuestion.find({ topic: topic._id }).select("_id difficulty");
    const ids = questions.map((q) => q._id);
    const total = ids.length;
    
    // Get all progress for this topic
    const progressRows = await UserProgress.find({
      user: req.user.userId,
      question: { $in: ids }
    });
    
    const solvedMap = {};
    progressRows.forEach((row) => {
      if (row.solved) {
        solvedMap[row.question.toString()] = true;
      }
    });
    
    // Calculate difficulty-specific counts
    const difficultyStats = {
      Easy: { total: 0, solved: 0 },
      Medium: { total: 0, solved: 0 },
      Hard: { total: 0, solved: 0 }
    };
    
    questions.forEach((q) => {
      const difficulty = q.difficulty;
      if (difficultyStats[difficulty]) {
        difficultyStats[difficulty].total++;
        if (solvedMap[q._id.toString()]) {
          difficultyStats[difficulty].solved++;
        }
      }
    });
    
    const totalSolved = Object.values(difficultyStats).reduce((sum, stat) => sum + stat.solved, 0);
    const percentage = total ? Number(((totalSolved / total) * 100).toFixed(2)) : 0;
    
    rows.push({
      id: topic._id,
      name: topic.name,
      solved: totalSolved,
      total,
      percentage,
      difficultyStats
    });
  }

  return res.json(rows);
});

router.get("/topics/:topicId/questions", async (req, res) => {
  const { topicId } = req.params;
  const questions = await DsaQuestion.find({ topic: topicId }).sort({ createdAt: 1 });
  const ids = questions.map((q) => q._id);
  const progressRows = await UserProgress.find({
    user: req.user.userId,
    question: { $in: ids }
  });
  const map = {};
  progressRows.forEach((row) => {
    map[row.question.toString()] = row;
  });

  const data = questions.map((q) => ({
    id: q._id,
    title: q.title,
    difficulty: q.difficulty,
    leetcodeUrl: q.leetcodeUrl || "",
    youtubeUrl: q.youtubeUrl || "",
    solved: Boolean(map[q._id.toString()]?.solved),
    status: map[q._id.toString()]?.solved ? "solved" : "unsolved",
    notes: map[q._id.toString()]?.notes || "",
    revision: Boolean(map[q._id.toString()]?.revision)
  }));

  const solved = data.filter((q) => q.status === "solved").length;
  return res.json({ topicId, solved, total: data.length, questions: data });
});

router.get("/progress/overall", async (req, res) => {
  const allQuestions = await DsaQuestion.find().select("_id difficulty");
  const total = allQuestions.length;
  const ids = allQuestions.map((q) => q._id);
  
  // Get all progress for this user
  const progressRows = await UserProgress.find({
    user: req.user.userId,
    question: { $in: ids }
  });
  
  const solvedMap = {};
  progressRows.forEach((row) => {
    if (row.solved) {
      solvedMap[row.question.toString()] = true;
    }
  });
  
  // Calculate difficulty-specific counts
  const difficultyStats = {
    Easy: { total: 0, solved: 0 },
    Medium: { total: 0, solved: 0 },
    Hard: { total: 0, solved: 0 }
  };
  
  allQuestions.forEach((q) => {
    const difficulty = q.difficulty;
    if (difficultyStats[difficulty]) {
      difficultyStats[difficulty].total++;
      if (solvedMap[q._id.toString()]) {
        difficultyStats[difficulty].solved++;
      }
    }
  });
  
  const totalSolved = Object.values(difficultyStats).reduce((sum, stat) => sum + stat.solved, 0);
  const percentage = total ? Number(((totalSolved / total) * 100).toFixed(2)) : 0;
  
  return res.json({ 
    solved: totalSolved, 
    total, 
    percentage,
    difficultyStats
  });
});

router.put("/questions/:questionId/progress", async (req, res) => {
  const { questionId } = req.params;
  const { solved, notes, revision } = req.body;
  const update = {};
  if (typeof solved === "boolean") update.solved = solved;
  if (typeof notes === "string") update.notes = notes;
  if (typeof revision === "boolean") update.revision = revision;

  const doc = await UserProgress.findOneAndUpdate(
    { user: req.user.userId, question: questionId },
    { $set: update },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return res.json(doc);
});

// Add exam history endpoint
router.get("/exam-history", async (req, res) => {
  try {
    // This is a placeholder - you would need to create an ExamResult model
    // For now, return empty array or mock data
    return res.json([]);
  } catch (error) {
    return res.status(400).json({ message: "Failed to fetch exam history", error: error.message });
  }
});

// Add POST endpoint for creating questions (used by JSON upload)
router.post("/questions", async (req, res) => {
  try {
    const { title, topic, difficulty, leetcodeUrl, youtubeUrl } = req.body;
    
    // Validate required fields
    if (!title || !topic || !difficulty) {
      return res.status(400).json({ 
        message: "Title, topic, and difficulty are required" 
      });
    }
    
    // Validate difficulty
    if (!['Easy', 'Medium', 'Hard'].includes(difficulty)) {
      return res.status(400).json({ 
        message: "Difficulty must be Easy, Medium, or Hard" 
      });
    }
    
    // Find or create topic by name
    let topicDoc = await Topic.findOne({ name: topic });
    if (!topicDoc) {
      topicDoc = new Topic({ name: topic });
      await topicDoc.save();
    }
    
    // Create new question with topic ObjectId
    const newQuestion = new DsaQuestion({
      title,
      topic: topicDoc._id,
      difficulty,
      leetcodeUrl: leetcodeUrl || '',
      youtubeUrl: youtubeUrl || ''
    });
    
    await newQuestion.save();
    
    return res.status(201).json({ 
      message: "Question created successfully",
      question: newQuestion
    });
    
  } catch (error) {
    console.error('Error creating question:', error);
    return res.status(500).json({ 
      message: "Failed to create question", 
      error: error.message 
    });
  }
});

module.exports = router;
