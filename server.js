import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

const app = express();
const PORT = process.env.PORT || 10000;
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "64kb" }));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: "draft-7", legacyHeaders: false }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", aiConfigured: Boolean(API_KEY), model: MODEL });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!API_KEY) return res.status(503).json({ error: "Hosting dashboard mein GEMINI_API_KEY set nahi hai." });
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!message) return res.status(400).json({ error: "Message khaali hai." });
    if (message.length > 8000) return res.status(413).json({ error: "Message bahut lamba hai." });

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-16) : [];
    const contents = [];
    for (const item of rawHistory) {
      if (!item || !["user", "model"].includes(item.role) || typeof item.content !== "string") continue;
      const content = item.content.trim().slice(0, 8000);
      if (content) contents.push({ role: item.role, parts: [{ text: content }] });
    }
    contents.push({ role: "user", parts: [{ text: message }] });

    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: "You are JARVIS, a capable and helpful personal AI assistant. Address the user as Boss naturally. Reply in the language the user uses, especially Hindi or Hinglish. Be accurate, friendly, concise, and practical. Do not claim to perform actions you cannot perform." }] },
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
        }),
        signal: AbortSignal.timeout(45_000)
      }
    );

    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const safeMessage = payload?.error?.message || `Gemini API error (${upstream.status})`;
      return res.status(502).json({ error: safeMessage.slice(0, 400) });
    }
    const reply = (payload.candidates?.[0]?.content?.parts || [])
      .map(part => part.text || "").join("").trim();
    if (!reply) return res.status(502).json({ error: "AI se khaali response mila. Dobara try karein." });
    res.json({ reply });
  } catch (error) {
    console.error("Chat request failed:", error.message);
    res.status(500).json({ error: "Server error. Thodi der baad dobara try karein." });
  }
});

app.use(express.static("public"));
app.get("*", (_req, res) => res.sendFile(process.cwd() + "/public/index.html"));

app.listen(PORT, "0.0.0.0", () => console.log(`JARVIS running on port ${PORT}`));
