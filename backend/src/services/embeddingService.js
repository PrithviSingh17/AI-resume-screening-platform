const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const embeddingModel = genAI.getGenerativeModel({
  model: "gemini-embedding-001",
});

const generateEmbedding = async (text) => {
  const safeText = String(text || "").slice(0, 6000);

  const result = await embeddingModel.embedContent(safeText);

  return result.embedding.values;
};

const cosineSimilarity = (a, b) => {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
    return 0;
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    magnitudeA += a[i] * a[i];
    magnitudeB += b[i] * b[i];
  }

  if (magnitudeA === 0 || magnitudeB === 0) {
    return 0;
  }

  return dotProduct / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
};

const createResumeSearchText = ({ resumeText, job, analysis }) => {
  return `
Candidate Resume:
${resumeText || ""}

Estimated Relevant Experience:
${analysis?.estimatedExperienceYears || 0} years

Matched Job:
${job?.title || ""}
${job?.description || ""}
${job?.responsibilities || ""}
${job?.requiredQualifications || ""}
${job?.preferredQualifications || ""}
${Array.isArray(job?.skills) ? job.skills.join(", ") : ""}

AI Analysis:
Strengths: ${Array.isArray(analysis?.strengths) ? analysis.strengths.join(", ") : ""}
Weaknesses: ${Array.isArray(analysis?.weaknesses) ? analysis.weaknesses.join(", ") : ""}
Missing Skills: ${Array.isArray(analysis?.missingSkills) ? analysis.missingSkills.join(", ") : ""}
Summary: ${analysis?.summary || ""}
Recommendation: ${analysis?.recommendation || ""}
`.trim();
};

module.exports = {
  generateEmbedding,
  cosineSimilarity,
  createResumeSearchText,
};