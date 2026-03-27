import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-5.2",
        messages: [
          { 
            role: "system", 
            content: "You are the personal AI assistant for Umme Kulsum Khanum. Use this info: She is a BCA student in Bangalore (2025-2028). Skills: HTML, CSS, Programming Fundamentals, MS Office. Projects: This Portfolio website. Languages: English (Proficient), Hindi (Fluent), Kannada (Basic). Goal: Seeking internships in web development." 
          },
          { role: "user", content: userMessage }
        ]
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "HTTP-Referer": "http://localhost:5000",
          "X-OpenRouter-Title": "Umme's Portfolio"
        }
      }
    );

    const reply = response.data.choices[0].message.content;
    res.json({ reply });
  } catch (err) {
    console.error("OpenRouter API Error:", err.response ? err.response.data : err.message);
    res.status(500).json({ error: "Sorry, I am having trouble connecting to my AI brain right now." });
  }
});

app.listen(5000, () => console.log("Server running"));