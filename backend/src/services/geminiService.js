const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

const analyzeResume = async (resumeText, jobDescription) => {
  const prompt = `
You are an ATS (Applicant Tracking System).

You will receive:

1. Job Description
2. Candidate Resume

Analyze both and return ONLY valid JSON.

Job Description:

${jobDescription}

Resume:

${resumeText}

Return JSON ONLY.

{
  "overallScore": 0,
  "skillScore": 0,
  "experienceScore": 0,
  "educationScore": 0,
  "strengths": [],
  "weaknesses": [],
  "missingSkills": [],
  "summary": "",
  "recommendation": "",
  "interviewQuestions": [
"Question 1",
"Question 2",
"Question 3",
"Question 4",
"Question 5"
]

}

Rules:

overallScore must be 0-100

skillScore must be 0-100

experienceScore must be 0-100

educationScore must be 0-100

recommendation must be one of:

"Hire"

"Consider"

"Reject"

Return ONLY JSON.

No markdown.

No explanation.
`;

  const result = await model.generateContent(prompt);

  const response = result.response.text();

  const cleaned = response
  .replace(/```json/g, "")
  .replace(/```/g, "")
  .trim();

return JSON.parse(cleaned);
};

module.exports = {
  analyzeResume,
};