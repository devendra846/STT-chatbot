const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const { createClient } = require("@deepgram/sdk");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.static("public"));

// Multer setup to store uploaded files temporarily
const upload = multer({ dest: "uploads/" });

// Deepgram client
const deepgram = createClient(process.env.DEEPGRAM_API_KEY);

app.post("/transcribe", upload.single("audio"), async (req, res) => {
  try {
    const audioBuffer = fs.readFileSync(req.file.path);

    const { result, error } = await deepgram.listen.prerecorded.transcribeFile(
      audioBuffer,
      {
        model: "general",
        language: "hi", // or "en" for English
        smart_format: true,
      }
    );

    fs.unlinkSync(req.file.path); // delete temp file

    if (error) throw error;

    const text = result.results.channels[0].alternatives[0].transcript;
    res.json({ text });
  } catch (err) {
    console.error("❌ Error:", err);
    res.status(500).json({ error: "Transcription failed" });
  }
});

app.listen(3000, () =>
  console.log("✅ Server running at http://localhost:3000")
);
