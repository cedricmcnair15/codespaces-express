import express from "express";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const storageFile = path.join(__dirname, "messages.json");

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, ".")));

let messages = [];
let nextId = 1;

async function loadMessages() {
  try {
    const content = await fs.readFile(storageFile, "utf8");
    messages = JSON.parse(content || "[]");
    nextId = messages.reduce((max, msg) => Math.max(max, msg.id), 0) + 1;
  } catch (error) {
    if (error.code === "ENOENT") {
      await saveMessages();
    } else {
      console.error("Failed to load messages:", error);
    }
  }
}

async function saveMessages() {
  await fs.writeFile(storageFile, JSON.stringify(messages, null, 2), "utf8");
}

app.get("/messages", (req, res) => {
  res.json(messages);
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/messages", async (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim()) {
    return res.status(400).json({ error: "Message text is required." });
  }

  const msg = {
    id: nextId++,
    text: text.trim(),
    timestamp: Date.now(),
  };

  messages.push(msg);
  await saveMessages();
  res.json(msg);
});

const PORT = process.env.PORT || 3000;

await loadMessages();

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
