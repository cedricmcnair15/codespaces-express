import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

let messages = [];

// Get all messages
app.get("/messages", (req, res) => {
  res.json(messages);
});

// Send a message
app.post("/messages", (req, res) => {
  const { text, sender } = req.body;

  const msg = {
    id: messages.length + 1,
    text,
    sender,
    timestamp: Date.now(),
  };

  messages.push(msg);
  res.json(msg);
});

app.listen(3000, () => console.log("Message server running on port 3000"));
