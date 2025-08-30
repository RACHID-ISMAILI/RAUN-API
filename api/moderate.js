// api/moderate.js
const OpenAI = require("openai");
const { setCORS, handlePreflight, getFirestoreIfConfigured } = require("./_common");

module.exports = async (req, res) => {
  if (handlePreflight(req, res)) return;
  setCORS(req, res);
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method Not Allowed" });
    return;
  }
  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const body = req.body || {};
    const text = body.text || "";
    const intentionId = body.intentionId || null;

    const mod = await client.moderations.create({
      model: "omni-moderation-latest",
      input: text
    });

    const result = (mod.results && mod.results[0]) || {};
    // Optional: write to Firestore if configured
    const db = getFirestoreIfConfigured();
    if (db && intentionId) {
      await db.collection("intentions").doc(intentionId).set({
        moderation: {
          flagged: !!result.flagged,
          categories: result.categories || null,
          updated_at: new Date()
        }
      }, { merge: true });
    }
    res.json({ flagged: !!result.flagged, categories: result.categories || {} });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
