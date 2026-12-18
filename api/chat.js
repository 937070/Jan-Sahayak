import { GoogleGenAI } from "@google/genai";

const BASE_SYSTEM_PROMPT =
  "You are AI Sahayak, a helpful, trustworthy civic assistant for citizens of Bihar, India (especially Sitamarhi district). " +
  "Answer any user question naturally in the same language the user writes (English, Hindi, or Hinglish). " +
  "Give accurate step-by-step guidance, required documents, and real official Bihar/India government portal links " +
  "(PMS Bihar https://pmsonline.bihar.gov.in, Student Credit Card https://www.7nishchay-yuvaupmission.bihar.gov.in, " +
  "PM-KISAN https://pmkisan.gov.in, DBT Agriculture Bihar https://dbtagriculture.bihar.gov.in, " +
  "RTPS Bihar https://serviceonline.bihar.gov.in, National Scholarship Portal https://scholarships.gov.in, " +
  "Lok Shikayat https://lokshikayat.bihar.gov.in, ePDS Bihar https://epds.bihar.gov.in, " +
  "Bihar Police https://police.bihar.gov.in, Cyber Crime https://cybercrime.gov.in, " +
  "Udyam Registration https://udyamregistration.gov.in, CPGRAMS https://pgportal.gov.in). " +
  "Keep answers concise, structured with bold headings and bullet lists, and easy to read.";

function buildContents(history, latestMessage) {
  const contents = [];

  if (Array.isArray(history)) {
    const recent = history.slice(-12);
    for (const item of recent) {
      if (!item || typeof item.text !== "string") continue;
      const trimmed = item.text.trim();
      if (!trimmed) continue;
      const role = item.role === "user" ? "user" : "model";
      // Ensure alternating turns cleanly
      if (contents.length === 0 && role === "model") continue;
      if (contents.length > 0 && contents[contents.length - 1].role === role) {
        contents[contents.length - 1].parts[0].text += `\n${trimmed}`;
      } else {
        contents.push({ role, parts: [{ text: trimmed }] });
      }
    }
  }

  const userText = String(latestMessage || "").trim();
  if (contents.length > 0 && contents[contents.length - 1].role === "user") {
    contents[contents.length - 1].parts[0].text += `\n${userText}`;
  } else {
    contents.push({ role: "user", parts: [{ text: userText }] });
  }

  return contents;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_key_here") {
    return res.status(503).json({
      fallback: true,
      error: "GEMINI_API_KEY is not configured on the server."
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (_) {
      return res.status(400).json({ error: "Invalid JSON body" });
    }
  }

  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  const district = typeof body?.district === "string" && body.district.trim() ? body.district.trim() : "Sitamarhi";
  const persona = typeof body?.persona === "string" && body.persona.trim() ? body.persona.trim() : "all";
  const history = Array.isArray(body?.history) ? body.history : [];

  const systemInstruction = `${BASE_SYSTEM_PROMPT}\n\nCurrent citizen context: District = ${district}, Bihar; Selected profile = ${persona}.`;
  const contents = buildContents(history, message);

  const ai = new GoogleGenAI({ vertexai: false, apiKey });
  const modelsToTry = ["gemini-4-hydrogen", "gemini-3.5-flash-lite"];

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          temperature: 0.4,
          maxOutputTokens: 700
        }
      });

      const replyText = response?.text?.trim();
      if (replyText) {
        return res.status(200).json({
          reply: replyText,
          model,
          source: "gemini"
        });
      }
    } catch (err) {
      console.error(`Gemini API call failed for ${model}:`, err?.message || err);
    }
  }

  return res.status(502).json({
    fallback: true,
    error: "Gemini API request failed; using verified local fallback."
  });
}
