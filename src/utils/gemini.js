import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

// ── Cache: same inputs → return stored result, zero API call ──
const responseCache = new Map();

function buildCacheKey(resume, jd) {
  return `${resume.slice(0, 300)}||${jd.slice(0, 200)}`;
}

// ── Retry with exponential backoff (1s → 2s → 4s) ──
async function generateWithRetry(model, prompt, retries = 3) {
  let delayMs = 1000;

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      return await model.generateContent(prompt);
    } catch (err) {
      const msg = err?.message ?? "";
      const isRateLimit =
        msg.includes("429") ||
        msg.includes("RESOURCE_EXHAUSTED") ||
        msg.includes("quota");

      if (!isRateLimit || attempt === retries - 1) throw err;

      console.warn(`429 hit — retrying in ${delayMs}ms (attempt ${attempt + 1}/${retries})`);
      await new Promise((res) => setTimeout(res, delayMs));
      delayMs *= 2;
    }
  }
}

function getErrorMessage(err) {
  const msg = err?.message ?? "";

  if (msg.includes("API_KEY_INVALID") || msg.includes("API key not valid"))
    return "Invalid API key. Check your VITE_GEMINI_API_KEY in .env and restart the dev server.";
  if (msg.includes("RESOURCE_EXHAUSTED") || msg.includes("quota"))
    return "Gemini quota reached. Already retried 3× with backoff — wait a minute and try again.";
  if (msg.includes("SAFETY") || msg.includes("safety"))
    return "Blocked by Gemini safety filters. Try rephrasing the job description.";
  if (msg.includes("fetch") || msg.includes("Failed to fetch"))
    return "Network error — check your connection and try again.";

  return `Unexpected error: ${msg || "unknown"}`;
}

function sanitizeResult(raw) {
  const score = Number(raw?.matchScore);
  return {
    matchScore: Number.isFinite(score) ? Math.min(100, Math.max(0, score)) : 0,
    summary: typeof raw?.summary === "string" ? raw.summary.trim() : "No summary provided.",
    presentSkills: Array.isArray(raw?.presentSkills)
      ? raw.presentSkills.filter((s) => typeof s === "string")
      : [],
    missingSkills: Array.isArray(raw?.missingSkills)
      ? raw.missingSkills.filter((s) => typeof s === "string")
      : [],
    suggestions: Array.isArray(raw?.suggestions)
      ? raw.suggestions.filter((s) => typeof s === "string")
      : [],
  };
}

export async function analyzeResume(resumeText, jobDescription) {
  const trimmedResume = resumeText.trim().slice(0, 6000);
  const trimmedJD = jobDescription.trim().slice(0, 4000);

  const cacheKey = buildCacheKey(trimmedResume, trimmedJD);
  if (responseCache.has(cacheKey)) {
    console.info("Cache hit — no API call made.");
    return responseCache.get(cacheKey);
  }

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" ,  generationConfig: {
    temperature: 0
  } });

  const prompt = `
You are an expert ATS (Applicant Tracking System) and career coach.

Analyze this resume against the job description and respond ONLY with a valid JSON object. No extra text, no markdown, just pure JSON.

RESUME:
${trimmedResume}

JOB DESCRIPTION:
${trimmedJD}

Return exactly this JSON structure:
{
  "matchScore": <number 0-100>,
  "summary": "<2 sentence overview of the candidate's fit>",
  "presentSkills": ["Python", "SQL"],
  "missingSkills": ["Java", "Docker"],
  "suggestions": [
    "Specific suggestion 1",
    "Specific suggestion 2",
    "Specific suggestion 3",
    "Specific suggestion 4"
  ]
}

IMPORTANT RULES:
- presentSkills and missingSkills must ONLY contain skills, technologies, or qualifications explicitly stated in the JOB DESCRIPTION
- A skill belongs in presentSkills if it is clearly evident anywhere in the resume (skills section, experience, or projects)
- A skill belongs in missingSkills if it is required or preferred in the JD but not evident anywhere in the resume
- Every skill label must be 1-3 words maximum, no parentheses, no explanations
- Capitalize each skill label properly (e.g., "Mobile Development" not "mobile application development")
- Include both technical skills AND soft skills if they appear in the JD
- Do not add skills based on general industry knowledge or assumptions
`.trim();

  let text;
  try {
    const result = await generateWithRetry(model, prompt);
    text = result.response.text();
  } catch (err) {
    throw new Error(getErrorMessage(err));
  }

  const cleaned = text.replace(/```json|```/g, "").trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(
      "Gemini returned a response that couldn't be parsed. Try again — this occasionally happens with long resumes."
    );
  }

  const sanitized = sanitizeResult(parsed);
  responseCache.set(cacheKey, sanitized);
  return sanitized;
}