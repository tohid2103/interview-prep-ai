const OpenAI = require("openai");

// Gemini free tier ka OpenAI-compatible endpoint use kar rahe hain,
// isliye "openai" library wahi rehti hai, sirf baseURL + apiKey badalte hain.
const openai = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

const AI_MODEL = "gemini-2.5-flash-lite";

/**
 * Retries a failing AI call once after a short delay. Handles transient
 * issues like hitting the free-tier rate limit (429) so a quick second
 * click right after a previous generation doesn't just fail outright.
 */
const withRetry = async (fn, retries = 2, delayMs = 2000) => {
  let lastError;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < retries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError;
};

/**
 * Safely extract JSON from an AI response, even if it wraps the JSON
 * in markdown code fences (```json ... ```) or adds extra text.
 */
const extractJSON = (rawText) => {
  let cleaned = rawText.trim();
  cleaned = cleaned.replace(/^```json\s*/i, "").replace(/^```\s*/i, "");
  cleaned = cleaned.replace(/```$/i, "");

  // Fallback: grab the first [...] or {...} block if extra text exists
  const arrayMatch = cleaned.match(/\[[\s\S]*\]/);
  const objectMatch = cleaned.match(/\{[\s\S]*\}/);
  if (arrayMatch) cleaned = arrayMatch[0];
  else if (objectMatch) cleaned = objectMatch[0];

  return JSON.parse(cleaned);
};

/**
 * Generate role-specific interview Q&A pairs.
 * THIS is the core dynamic logic: role/experience/topics/difficulty
 * are injected into the prompt at request time, so ANY role works
 * without hardcoding a single question anywhere in the codebase.
 */
const generateInterviewQuestions = async ({
  role,
  experience,
  topicsToFocus,
  difficulty,
  numberOfQuestions,
}) => {
  const targetCount = Number(numberOfQuestions) || 5;

  const buildPrompt = (count, avoidList) => `
You are an expert technical interviewer with 20 years of experience hiring for the role of "${role}".

Generate exactly ${count} interview questions with detailed answers for a candidate with ${experience} years of experience applying for "${role}".
${topicsToFocus ? `Focus especially on these topics: ${topicsToFocus}.` : ""}
Difficulty level: ${difficulty}.
${avoidList.length ? `Do NOT repeat or closely rephrase any of these already-used questions: ${avoidList.join(" | ")}` : ""}

Rules:
- You MUST return exactly ${count} questions - not fewer, not more.
- Questions must be realistic and commonly asked in real interviews for this exact role.
- Answers must be crisp and technically accurate — STRICTLY 1 to 2 short sentences maximum. Do not write long explanations or multiple points.
- Do not repeat similar questions.
- Return ONLY valid JSON, with no extra commentary, in this exact format:
[
  { "question": "string", "answer": "string" }
]
`.trim();

  let collected = [];
  let attempts = 0;

  // The AI is unreliable about hitting an exact count on the first try,
  // so we keep asking for the shortfall until we reach the target
  // (capped at a few attempts so a stubborn response can't loop forever).
  while (collected.length < targetCount && attempts < 4) {
    const remaining = targetCount - collected.length;
    const prompt = buildPrompt(remaining, collected.map((q) => q.question));

    const response = await withRetry(() =>
      openai.chat.completions.create({
        model: AI_MODEL,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      })
    );

    const rawText = response.choices[0].message.content;
    let batch;
    try {
      batch = extractJSON(rawText);
    } catch {
      batch = [];
    }

    if (Array.isArray(batch)) {
      collected = collected.concat(batch);
    }
    attempts++;
  }

  if (collected.length === 0) {
    throw new Error("AI response was not a valid questions array");
  }

  return collected.slice(0, targetCount);
};

/**
 * Generate a deeper, more detailed explanation for a single question.
 * Used by the "Learn More" button.
 */
const generateConceptExplanation = async ({ question }) => {
  const prompt = `
Explain the following interview question in depth, as if teaching a student who wants to
truly master the concept (not just memorize an answer).

Question: "${question}"

Return ONLY valid JSON in this format:
{
  "title": "short concept title",
  "explanation": "detailed explanation, 4-8 sentences",
  "example": "a short code snippet or real-world example if relevant, else empty string"
}
`.trim();

  const response = await withRetry(() =>
    openai.chat.completions.create({
      model: AI_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.6,
    })
  );

  const rawText = response.choices[0].message.content;
  return extractJSON(rawText);
};

/**
 * Convert existing session Q&A into multiple-choice quiz questions.
 * Reuses questions already generated for the session (no wasted AI calls
 * regenerating content from scratch).
 */
const generateQuizFromQuestions = async ({ questions, difficulty }) => {
  const qaList = questions
    .map((q, i) => `${i + 1}. Q: ${q.question}\n   A: ${q.answer}`)
    .join("\n");

  const prompt = `
Convert the following interview Q&A pairs into multiple-choice quiz questions.
Difficulty level: ${difficulty}.

${qaList}

Rules:
- Each question must have exactly 4 options: 1 correct answer (a short, precise version of the real answer) and 3 plausible but incorrect distractors.
- Write the "fullAnswer" in a clear, friendly, conversational tone - as if a mentor is explaining it to a candidate, not a textbook definition. Keep it to 2-3 sentences.
- Do not worry about the order of options - that will be handled separately.

Return ONLY valid JSON in this exact format:
[
  {
    "question": "string",
    "options": ["string", "string", "string", "string"],
    "correctAnswer": "string (must exactly match one of the options)",
    "fullAnswer": "string"
  }
]
`.trim();

  const response = await withRetry(() =>
    openai.chat.completions.create({
      model: AI_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.5,
    })
  );

  const rawText = response.choices[0].message.content;
  const quiz = extractJSON(rawText);

  if (!Array.isArray(quiz)) {
    throw new Error("AI response was not a valid quiz array");
  }

  // The AI is unreliable at truly randomizing option order (it tends to
  // place the correct answer first). We fix this ourselves with a proper
  // Fisher-Yates shuffle on each question's options array. correctAnswer
  // is stored as text, so shuffling the array order doesn't break matching.
  const shuffled = quiz.map((q) => {
    const options = [...q.options];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return { ...q, options };
  });

  return shuffled;
};

module.exports = {
  generateInterviewQuestions,
  generateConceptExplanation,
  generateQuizFromQuestions,
};