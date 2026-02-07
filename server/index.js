const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
require("dotenv").config();

const Groq = require("groq-sdk");

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ dest: "uploads/" });

// Initialize Groq client with API key from .env
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.post("/analyze", upload.single("logfile"), async (req, res) => {
  try {
    const description = req.body.description || "";
    const logData = fs.readFileSync(req.file.path, "utf8");

    // Prompt for AI Ops analysis
    const prompt = `
You are a senior DevOps engineer.

Analyze this incident.

Description:
${description}

Logs:
${logData}

Provide output in this format:

SUMMARY:
ROOT CAUSE:
FIX STEPS:
INCIDENT REPORT:
`;

    // Call Groq API with supported model
    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile", // ✅ updated model
      messages: [
        {
          role: "system",
          content: "You are an AI Ops assistant that analyzes server logs."
        },
        {
          role: "user",
          content: prompt
        }
      ],
    });

    // Send the AI response back to frontend
    res.json({ result: response.choices[0].message.content });
  } catch (err) {
    console.error("Error in /analyze:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.listen(5000, () =>
  console.log("🚀 Server running on port 5000 with Groq API (llama-3.3-70b-versatile)")
);




// const express = require("express");
// const cors = require("cors");
// const multer = require("multer");
// const fs = require("fs");
// require("dotenv").config();

// const Groq = require("groq-sdk");

// const app = express();
// app.use(cors());
// app.use(express.json());

// const upload = multer({ dest: "uploads/" });

// const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// app.post("/analyze", upload.single("logfile"), async (req, res) => {
//   try {
//     const description = req.body.description || "";
//     const logData = fs.readFileSync(req.file.path, "utf8");

//     const prompt = `
// You are a senior DevOps engineer.

// Analyze this incident.

// Description:
// ${description}

// Logs:
// ${logData}

// Provide:
// SUMMARY:
// ROOT CAUSE:
// FIX STEPS:
// INCIDENT REPORT:
// `;

//     const response = await groq.chat.completions.create({
//       model: "mixtral-8x7b-32768",
//       messages: [
//         {
//           role: "system",
//           content: "You are an AI Ops assistant that analyzes server logs."
//         },
//         {
//           role: "user",
//           content: prompt
//         }
//       ],
//     });

//     res.json({ result: response.choices[0].message.content });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Something went wrong" });
//   }
// });

// app.listen(5000, () => console.log("🚀 Server running on port 5000 with Groq API"));




// const express = require("express");
// const cors = require("cors");
// const multer = require("multer");
// const fs = require("fs");
// require("dotenv").config();
// const OpenAI = require("openai");

// const app = express();
// app.use(cors());
// app.use(express.json());

// const upload = multer({ dest: "uploads/" });

// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

// app.post("/analyze", upload.single("logfile"), async (req, res) => {
//   try {
//     const description = req.body.description || "";
//     const logData = fs.readFileSync(req.file.path, "utf8");

//     const prompt = `
// You are a senior DevOps engineer.

// Analyze this incident.

// Description:
// ${description}

// Logs:
// ${logData}

// Give output in this format:

// SUMMARY:
// ROOT CAUSE:
// FIX STEPS:
// INCIDENT REPORT:
// `;

//     const response = await openai.chat.completions.create({
//       model: "gpt-4o-mini",
//       messages: [{ role: "user", content: prompt }],
//     });

//     res.json({ result: response.choices[0].message.content });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Something went wrong" });
//   }
// });

// app.listen(5000, () => console.log("🚀 Server running on port 5000"));




// const express = require("express");
// const cors = require("cors");
// const multer = require("multer");
// const fs = require("fs");
// require("dotenv").config();
// const OpenAI = require("openai");

// const app = express();
// app.use(cors());
// app.use(express.json());

// const upload = multer({ dest: "uploads/" });

// const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// app.post("/analyze", upload.single("logfile"), async (req, res) => {
//   const description = req.body.description;
//   const logData = fs.readFileSync(req.file.path, "utf8");

//   const prompt = `
// You are a senior DevOps engineer.

// Analyze this incident.

// Description: ${description}

// Logs: ${logData}

// Provide:
// 1. Summary
// 2. Root Cause
// 3. Suggested Fix Steps
// 4. Full Incident Report
// `;

//   const response = await openai.chat.completions.create({
//     model: "gpt-4o-mini",
//     messages: [{ role: "user", content: prompt }],
//   });

//   const text = response.choices[0].message.content;

//   res.json({
//     summary: text,
//     rootCause: text,
//     fix: text,
//     report: text,
//   });
// });

// app.listen(5000, () => console.log("Server running on port 5000"));
