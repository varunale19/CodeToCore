const mongoose = require("mongoose");
const path = require("path");

// Load .env
require("dotenv").config({ path: path.join(__dirname, "backend", ".env") });

const ExamQuestion = require("./backend/src/models/ExamQuestion");

async function run() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/rtrp", {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });
  
  const additionalTopics = ["Transactions", "Indexing", "Relational Algebra"];
  const subject = "DBMS";

  for (const topic of additionalTopics) {
    const exists = await ExamQuestion.findOne({ subject, topic });
    if (!exists) {
      await ExamQuestion.create({
        subject: subject,
        topic: topic,
        question: `Topic Placeholder: ${topic}`,
        options: ["", "", "", ""],
        correctAnswer: 0
      });
      console.log(`Added placeholder for ${topic}`);
    } else {
      console.log(`${topic} already exists`);
    }
  }

  mongoose.connection.close();
}

run().catch(console.error);
