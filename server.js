const express = require("express");
const bodyParser = require("body-parser");
const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = 3001;

app.use(bodyParser.json());

// Conversation memory (kept in memory, capped at 10 exchanges)
let conversationHistory = [];
const MAX_MEMORY = 10;

// Serve persona dynamically (frontend calls this once at startup)
app.get("/persona", (req, res) => {
  const personaFile = path.join(__dirname, "person.conf");
  fs.readFile(personaFile, "utf8", (err, data) => {
    if (err) {
      console.error("Error reading person.conf:", err);
      res.status(500).send("Error loading persona.");
    } else {
      res.send(data);
    }
  });
});

// Chat endpoint
app.post("/chat", async (req, res) => {
  console.log("===== Incoming /chat request =====");
  console.log("Request body:", req.body);

  const { conversation } = req.body;
  if (!conversation || !Array.isArray(conversation)) {
    console.log("Invalid conversation format received");
    return res.status(400).json({ error: "Invalid conversation format" });
  }

  // Always load persona fresh for each request
  const personaFile = path.join(__dirname, "person.conf");
  let personaText = "You are Thor, a friendly AI assistant.";
  try {
    personaText = fs.readFileSync(personaFile, "utf8").trim();
  } catch (err) {
    console.error("Error reading person.conf, using default persona:", err);
  }
  const systemMsg = { role: "system", content: personaText };

  // Update memory with the latest user message(s)
  const userMsgs = conversation.filter((msg) => msg.role === "user");
  conversationHistory.push(...userMsgs);

  // Trim memory
  if (conversationHistory.length > MAX_MEMORY) {
    conversationHistory = conversationHistory.slice(-MAX_MEMORY);
  }

  // Combine persona + memory
  const messagesToSend = [systemMsg, ...conversationHistory];

  console.log("Messages sent to AI:", messagesToSend);

  try {
    const response = await fetch(process.env.OPENROUTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL,
        messages: messagesToSend,
      }),
    });

    const data = await response.json();
    console.log("AI raw response:", data);

    const reply =
      data.choices && data.choices[0]?.message?.content
        ? data.choices[0].message.content
        : "No reply from AI.";

    // Save reply in memory
    conversationHistory.push({ role: "assistant", content: reply });

    res.json({ reply });
  } catch (error) {
    console.error("Error connecting to AI:", error);
    res.status(500).json({ error: "Error connecting to AI" });
  }
});

app.listen(PORT, () => {
  console.log(`Thor server running at http://localhost:${PORT}`);
});
