const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const clampScore = (score) => {
  const number = Number(score);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(number)));
};

const isSeniorRole = (jobDescription) => {
  const normalizedJob = jobDescription.toLowerCase();

  return (
    normalizedJob.includes("senior-level") ||
    normalizedJob.includes("manager") ||
    normalizedJob.includes("director")
  );
};

const calculateOverallScore = (analysis, jobDescription) => {
  const skillScore = clampScore(analysis.skillScore);
  const experienceScore = clampScore(analysis.experienceScore);
  const educationScore = clampScore(analysis.educationScore);
  const originalOverallScore = clampScore(analysis.overallScore);

  // Keep entry-level and mid-level scoring unchanged.
  if (!isSeniorRole(jobDescription)) {
    return originalOverallScore;
  }

  // Senior scoring:
  // 70% experience, 10% skills, 10% education, 10% overall role fit.
  return clampScore(
    experienceScore * 0.7 +
      skillScore * 0.1 +
      educationScore * 0.1 +
      originalOverallScore * 0.1
  );
};

const getRecommendation = (overallScore, originalRecommendation, jobDescription) => {
  // Keep entry-level and mid-level recommendation unchanged.
  if (!isSeniorRole(jobDescription)) {
    return originalRecommendation;
  }

  if (overallScore >= 80) {
    return "Hire";
  }

  if (overallScore >= 55) {
    return "Consider";
  }

  return "Reject";
};

const generateContentWithRetry = async (prompt) => {
  const retryDelays = [1000, 2000, 4000];

  for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
    try {
      return await model.generateContent(prompt);
    } catch (error) {
      const isTemporaryGeminiError =
        error.status === 503 ||
        error.status === 429 ||
        error.message?.includes("high demand");

      if (!isTemporaryGeminiError || attempt === retryDelays.length) {
        throw error;
      }

      await wait(retryDelays[attempt]);
    }
  }
};

const analyzeResume = async (resumeText, jobDescription) => {
  const prompt = `
You are an expert AI resume screening assistant for recruiters.

You will receive:

1. A full job profile
2. A candidate resume

The job profile may include:
- Job title
- Department or category
- Experience level
- Employment type
- Location or work mode
- Job description
- Responsibilities
- Required qualifications
- Preferred qualifications
- Required skills or keywords

Your task is to evaluate how well the candidate matches the full job profile, not just keywords.

Important evaluation rules:
- Evaluate the resume against the full job profile.
- Consider experience level carefully.
- When evaluating experience, infer years of experience from date ranges in the resume.
- For example, "2021 - Present" should count from 2021 to the current year.
- If multiple jobs overlap, do not double-count overlapping years.
- If exact months are missing, estimate fairly using years.
- Do not mark experience as missing only because the resume does not explicitly say "5 years experience".
- If the role is entry-level, do not penalize the candidate heavily for not having senior-level experience.
- If the role is senior-level or manager-level, experience and responsibility depth should matter more.
- For senior-level, manager, or director roles, value proven ownership, leadership, mentoring, architecture, delivery responsibility, measurable impact, and years of relevant experience more than a simple count of matched skills.
- Do not reduce a strong senior candidate too heavily only because a few individual tools or keywords are missing, if the resume shows comparable senior-level responsibility and transferable experience.
- Skills are important, but they are not the only factor.
- Consider responsibilities, qualifications, education, work history, projects, achievements, and domain relevance.
- Do not reward keyword stuffing if the resume does not show real evidence.
- Be fair to candidates from non-technical roles.
- If information is missing from the resume, mention it in weaknesses or missingSkills.
- Scores must be realistic and useful for recruiters.

Current year:
2026

Job Profile:

${jobDescription}

Candidate Resume:

${resumeText}

Return ONLY valid JSON in this exact structure:

{
  "overallScore": 0,
  "skillScore": 0,
  "experienceScore": 0,
  "educationScore": 0,
  "estimatedExperienceYears": 0,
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

Scoring rules:
- overallScore must be a number from 0 to 100.
- skillScore must be a number from 0 to 100.
- experienceScore must be a number from 0 to 100.
- educationScore must be a number from 0 to 100.
- For senior-level, manager, or director roles, experienceScore should carry more importance than skillScore.
- For senior-level, manager, or director roles, skillScore should measure evidence-backed skills and not only the number of keywords present.
- strengths must contain 3 to 6 specific points.
- weaknesses must contain 2 to 5 specific points.
- missingSkills must contain specific missing skills, qualifications, tools, or experience gaps.
- summary must be a concise recruiter-friendly paragraph.
- recommendation must be exactly one of: "Hire", "Consider", "Reject".
- interviewQuestions must contain exactly 5 role-specific questions.
- Estimate total relevant years of experience from date ranges in the resume.
- For example, "2021 - Present" should count from 2021 to current year 2026, approximately 5 years.
- If multiple roles overlap, do not double-count overlapping years.
- If exact months are missing, estimate fairly using years.
- Return estimatedExperienceYears as a number.
- Mention the estimated years of relevant experience in the summary when possible.
- estimatedExperienceYears must be a number. Use 0 if experience cannot be estimated.

Recommendation guidance:
- Use "Hire" only when the candidate is a strong match for the role.
- Use "Consider" when the candidate has useful overlap but also has gaps.
- Use "Reject" when the candidate is clearly not suitable for the role.

Return ONLY JSON.
Do not include markdown.
Do not include explanation.
Do not include comments.
`;

  const result = await generateContentWithRetry(prompt);

  const response = result.response.text();

  const cleaned = response
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  const analysis = JSON.parse(cleaned);
  const overallScore = calculateOverallScore(analysis, jobDescription);

  return {
    ...analysis,
    skillScore: clampScore(analysis.skillScore),
    experienceScore: clampScore(analysis.experienceScore),
    educationScore: clampScore(analysis.educationScore),
    estimatedExperienceYears: Number(analysis.estimatedExperienceYears) || 0,
    overallScore,
    recommendation: getRecommendation(
      overallScore,
      analysis.recommendation,
      jobDescription
    ),
    prompt,
    rawResponse: response,
  };
};

module.exports = {
  analyzeResume,
};