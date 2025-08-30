// Shared helpers for Vercel serverless functions
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://raun2-a392c.web.app";

function setCORS(req, res) {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

function handlePreflight(req, res) {
  if (req.method === "OPTIONS") {
    setCORS(req, res);
    res.statusCode = 204;
    res.end();
    return true;
  }
  return false;
}

let admin = null;
let db = null;
function getFirestoreIfConfigured() {
  try {
    if (db) return db;
    const sa = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!sa) return null;
    const creds = JSON.parse(sa);
    // lazy-require to avoid cold start if not set
    admin = require("firebase-admin");
    if (!admin.apps.length) {
      admin.initializeApp({ credential: admin.credential.cert(creds) });
    }
    db = admin.firestore();
    return db;
  } catch (e) {
    console.error("Firestore init skipped:", e.message);
    return null;
  }
}

module.exports = { setCORS, handlePreflight, getFirestoreIfConfigured };
