const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Topic = require("./models/Topic");
const DsaQuestion = require("./models/DsaQuestion");
const ExamQuestion = require("./models/ExamQuestion");
const Subject = require("./models/Subject");

const initialSubjects = [
  { name: "DBMS", description: "Database Management Systems" },
  { name: "Operating System", description: "OS concepts and processes" },
  { name: "Computer Networks", description: "Networking protocols and architecture" },
  { name: "SQL", description: "Structured Query Language" }
];

const initialTopics = [
  "Binary Search",
  "Strings",
  "Linked List",
  "Recursion",
  "Bit Manipulation",
  "Stack and Queue",
  "Sliding Window & Two Pointer",
  "Heaps",
  "Greedy",
  "Binary Trees",
  "Binary Search Tree",
  "Dynamic Programming",
  "Tries"
];

const initialDsaQuestions = [
  {
    title: "Binary search in sorted array",
    topic: "Binary Search",
    difficulty: "Easy",
    leetcodeUrl: "https://leetcode.com/problems/binary-search/",
    youtubeUrl: "https://www.youtube.com/watch?v=s4DPM8ct1pI"
  },
  {
    title: "Reverse a string in-place",
    topic: "Strings",
    difficulty: "Easy",
    leetcodeUrl: "https://leetcode.com/problems/reverse-string/",
    youtubeUrl: "https://www.youtube.com/watch?v=_gJ3to4RyeQ"
  },
  {
    title: "Detect cycle in linked list",
    topic: "Linked List",
    difficulty: "Medium",
    leetcodeUrl: "https://leetcode.com/problems/linked-list-cycle/",
    youtubeUrl: "https://www.youtube.com/watch?v=gBTe7lFR3vc"
  },
  {
    title: "Generate subsets using recursion",
    topic: "Recursion",
    difficulty: "Medium",
    leetcodeUrl: "https://leetcode.com/problems/subsets/",
    youtubeUrl: "https://www.youtube.com/watch?v=REOH22Xwdkk"
  },
  {
    title: "Check odd or even using bitwise",
    topic: "Bit Manipulation",
    difficulty: "Easy",
    leetcodeUrl: "",
    youtubeUrl: ""
  },
  {
    title: "Implement stack using queues",
    topic: "Stack and Queue",
    difficulty: "Hard",
    leetcodeUrl: "https://leetcode.com/problems/implement-stack-using-queues/",
    youtubeUrl: "https://www.youtube.com/watch?v=jDZQKzEtbYQ"
  }
];

const initialExamQuestions = [
  {
    subject: "DBMS",
    topic: "Normalization",
    question: "Which normal form removes transitive dependency?",
    options: ["1NF", "2NF", "3NF", "BCNF"],
    correctAnswer: 2
  },
  {
    subject: "DBMS",
    topic: "Normalization",
    question: "What is the purpose of normalization?",
    options: ["Increase performance", "Reduce redundancy", "Add security", "Improve indexing"],
    correctAnswer: 1
  },
  {
    subject: "DBMS",
    topic: "SQL Queries",
    question: "Which keyword is used to filter grouped records?",
    options: ["WHERE", "GROUP BY", "HAVING", "ORDER BY"],
    correctAnswer: 2
  },
  {
    subject: "DBMS",
    topic: "SQL Queries",
    question: "What does JOIN do in SQL?",
    options: ["Combine tables", "Delete records", "Create indexes", "Backup data"],
    correctAnswer: 0
  },
  {
    subject: "Operating System",
    topic: "Process Scheduling",
    question: "Which scheduling algorithm may cause starvation?",
    options: ["FCFS", "Round Robin", "Priority Scheduling", "SJF"],
    correctAnswer: 2
  },
  {
    subject: "Operating System",
    topic: "Process Scheduling",
    question: "What is a ready queue?",
    options: ["Waiting for I/O", "Processes ready to run", "Completed processes", "Blocked processes"],
    correctAnswer: 1
  },
  {
    subject: "Operating System",
    topic: "Memory Management",
    question: "What is paging?",
    options: ["Memory allocation", "Disk storage", "Process scheduling", "File management"],
    correctAnswer: 0
  },
  {
    subject: "Computer Networks",
    topic: "Network Layers",
    question: "Which layer handles routing?",
    options: ["Data Link", "Transport", "Network", "Session"],
    correctAnswer: 2
  },
  {
    subject: "Computer Networks",
    topic: "Network Protocols",
    question: "What is TCP?",
    options: ["Connectionless protocol", "Connection-oriented protocol", "Routing protocol", "DNS protocol"],
    correctAnswer: 1
  },
  {
    subject: "SQL",
    topic: "Basic Queries",
    question: "Which statement retrieves data from a table?",
    options: ["INSERT", "UPDATE", "SELECT", "DELETE"],
    correctAnswer: 2
  }
];

async function seed() {
  console.log("Seed function started...");
  
  const adminExists = await User.findOne({ role: "admin" });
  console.log("Admin exists check:", adminExists);
  
  if (!adminExists) {
    console.log("Creating admin user...");
    const hashedAdmin = await bcrypt.hash("admin123", 10);
    const adminUser = await User.create({ username: "admin", password: hashedAdmin, role: "admin" });
    console.log("Admin user created:", adminUser);
  } else {
    console.log("Admin user already exists");
  }

  const userExists = await User.findOne({ username: "user" });
  if (!userExists) {
    const hashedUser = await bcrypt.hash("user123", 10);
    await User.create({ username: "user", password: hashedUser, role: "user" });
  }

  // Seed subjects
  for (const subject of initialSubjects) {
    await Subject.updateOne(
      { name: subject.name },
      subject,
      { upsert: true }
    );
  }

  for (const topicName of initialTopics) {
    await Topic.updateOne({ name: topicName }, { name: topicName }, { upsert: true });
  }

  const topicMap = {};
  const topics = await Topic.find();
  topics.forEach((topic) => {
    topicMap[topic.name] = topic._id;
  });

  for (const item of initialDsaQuestions) {
    const topicId = topicMap[item.topic];
    if (!topicId) continue;
    await DsaQuestion.updateOne(
      { title: item.title, topic: topicId },
      {
        title: item.title,
        topic: topicId,
        difficulty: item.difficulty,
        leetcodeUrl: item.leetcodeUrl || "",
        youtubeUrl: item.youtubeUrl || ""
      },
      { upsert: true }
    );
  }

  for (const exam of initialExamQuestions) {
    await ExamQuestion.deleteMany({ subject: exam.subject, question: exam.question });
    await ExamQuestion.create(exam);
  }
}

module.exports = seed;
