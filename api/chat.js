// api/chat.js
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
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const userId = body.userId || "anon";

    // Note: Without service account, we cannot read capsules from Firestore here.
    // You can send context from the frontend or configure FIREBASE_SERVICE_ACCOUNT
    // and read Firestore similarly to the Firebase Functions version.
    const system = [
      "Tu es RAUN, assistant francophone concis et bienveillant.",
      "Si tu n’es pas sûr, dis-le clairement."
    ].join("\n");

    const resp = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "system", content: system }].concat(messages),
      temperature: 0.2
    });

    const answer = (resp.choices && resp.choices[0] && resp.choices[0].message) ||
      { role: "assistant", content: "" };

    // Optional: minimal log if Firestore configured
    const db = getFirestoreIfConfigured();
    if (db) {
      await db.collection("conversations")
        .doc(userId)
        .collection("messages")
        .doc()
        .set({
          ts: new Date(),
          in: messages.length ? messages[messages.length - 1] : null,
          out: answer
        });
    }

    res.json({ message: answer });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
