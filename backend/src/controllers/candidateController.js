const Candidate = require("../models/Candidate");
const { extractText } = require("../services/pdfService");
const ResumeAnalysis = require("../models/ResumeAnalysis");
const JobDescription = require("../models/JobDescription");
const {
  generateEmbedding,
  cosineSimilarity,
  createResumeSearchText,
} = require("../services/embeddingService");
const { analyzeResume } = require("../services/geminiService");
const { Op } = require("sequelize");

const uploadCandidate = async (req, res) => {
  try {
    const { name, email, jobId } = req.body;

    if (!req.file) {
      return res.status(400).json({
        message: "Resume is required",
      });
    }

    const resumeText = await extractText(req.file.path);
    if (!resumeText || resumeText.trim().length < 100) {
  return res.status(400).json({
    message: "Resume text could not be extracted properly. Please upload a clearer PDF.",
  });
}

    const candidate = await Candidate.create({
      name,
      email,
      jobId,
      uploadedBy: req.user.id,
      resumeUrl: req.file.path,
      resumeText,
    });

    const job = await JobDescription.findByPk(jobId);

    if (!job) {
      return res.status(404).json({
        message: "Job Description not found",
      });
    }

    const analysis = await analyzeResume(
      resumeText,
      `
Title:
${job.title}

Department:
${job.department || "Not specified"}

Experience Level:
${job.experienceLevel || "Not specified"}

Employment Type:
${job.employmentType || "Not specified"}

Location:
${job.location || "Not specified"}

Description:
${job.description}

Responsibilities:
${job.responsibilities || "Not specified"}

Required Qualifications:
${job.requiredQualifications || "Not specified"}

Preferred Qualifications:
${job.preferredQualifications || "Not specified"}

Required Skills / Keywords:
${job.skills.join(", ")}
`
    );

    const savedAnalysis = await ResumeAnalysis.create({
      candidateId: candidate.id,
      jobId,

      overallScore: analysis.overallScore,
      skillScore: analysis.skillScore,
      experienceScore: analysis.experienceScore,
      educationScore: analysis.educationScore,
estimatedExperienceYears: analysis.estimatedExperienceYears,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      missingSkills: analysis.missingSkills,

      interviewQuestions: analysis.interviewQuestions,

      summary: analysis.summary,

      recommendation: analysis.recommendation,
      prompt: analysis.prompt,
rawResponse: analysis.rawResponse,
    });
const searchText = createResumeSearchText({
  resumeText,
  job,
  analysis: savedAnalysis,
});

const resumeEmbedding = await generateEmbedding(searchText);

await candidate.update({
  resumeEmbedding,
});
    return res.status(201).json({
      message: "Resume uploaded and analyzed successfully",
      candidate,
      analysis,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Upload failed",
    });
  }
};

const semanticSearchCandidates = async (req, res) => {
  try {
    const { query, limit = 10 } = req.query;

    if (!query || !query.trim()) {
      return res.status(400).json({
        message: "Search query is required",
      });
    }

    const queryEmbedding = await generateEmbedding(query);

    const candidates = await Candidate.findAll({
      where: {
        uploadedBy: req.user.id,
      },
      include: [
        {
          model: JobDescription,
          attributes: ["title"],
        },
        {
          model: ResumeAnalysis,
          attributes: [
            "overallScore",
            "recommendation",
            "summary",
            "strengths",
            "estimatedExperienceYears",
            "missingSkills",
          ],
        },
      ],
    });

    const rankedCandidates = candidates
  .filter((candidate) => Array.isArray(candidate.resumeEmbedding))
  .map((candidate) => {
    const matchScore = cosineSimilarity(
      queryEmbedding,
      candidate.resumeEmbedding
    );

    return {
      id: candidate.id,
      name: candidate.name,
      email: candidate.email,
      jobTitle: candidate.JobDescription
        ? candidate.JobDescription.title
        : null,
      overallScore: candidate.ResumeAnalysis
        ? candidate.ResumeAnalysis.overallScore
        : null,
      recommendation: candidate.ResumeAnalysis
        ? candidate.ResumeAnalysis.recommendation
        : null,
      summary: candidate.ResumeAnalysis
        ? candidate.ResumeAnalysis.summary
        : null,
      estimatedExperienceYears: candidate.ResumeAnalysis
        ? candidate.ResumeAnalysis.estimatedExperienceYears
        : null,
      matchScore: Math.round(matchScore * 100),
      uploadedAt: candidate.createdAt,
    };
  })
  .sort((a, b) => b.matchScore - a.matchScore)
  .filter((candidate) => candidate.matchScore >= 45)
  .slice(0, Number(limit));

    res.status(200).json({
      candidates: rankedCandidates,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Semantic search failed",
    });
  }
};
const backfillCandidateEmbeddings = async (req, res) => {
  try {
    const candidates = await Candidate.findAll({
      where: {
        uploadedBy: req.user.id,
      },
    });

    let updated = 0;
    let skipped = 0;

    for (const candidate of candidates) {
      if (Array.isArray(candidate.resumeEmbedding)) {
        skipped++;
        continue;
      }

      if (!candidate.resumeText || candidate.resumeText.trim().length < 100) {
        skipped++;
        continue;
      }

      const job = await JobDescription.findByPk(candidate.jobId);

      const analysis = await ResumeAnalysis.findOne({
        where: {
          candidateId: candidate.id,
        },
      });

      const searchText = createResumeSearchText({
        resumeText: candidate.resumeText,
        job,
        analysis,
      });

      const resumeEmbedding = await generateEmbedding(searchText);

      await candidate.update({
        resumeEmbedding,
      });

      updated++;
    }

    res.status(200).json({
      message: "Candidate embeddings backfilled successfully",
      updated,
      skipped,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Embedding backfill failed",
    });
  }
};

const getCandidates = async (req, res) => {
  try {
    const {
  search,
  page = 1,
  limit = 10,
  sort = "createdAt",
  order = "DESC",
} = req.query;

const whereClause = {};
const pageNumber = parseInt(page, 10);
const limitNumber = parseInt(limit, 10);

const offset = (pageNumber - 1) * limitNumber;

if (search) {
  whereClause[Op.or] = [
    {
      name: {
        [Op.iLike]: `%${search}%`,
      },
    },
    {
      email: {
        [Op.iLike]: `%${search}%`,
      },
    },
  ];
}
const totalCandidates = await Candidate.count({
  where: whereClause,
});
const candidateSortableFields = [
  "name",
  "email",
  "createdAt",
];

let orderClause = [["createdAt", "DESC"]];

if (candidateSortableFields.includes(sort)) {
  orderClause = [[sort, order.toUpperCase()]];
}
const candidates = await Candidate.findAll({
  where: whereClause,
   limit: limitNumber,

  offset,

      include: [
        {
          model: JobDescription,
          attributes: ["title"],
        },
        {
          model: ResumeAnalysis,
          attributes: [
            "overallScore",
            "recommendation",
          ],
        },
      ],

      order: orderClause,
    });

    const response = candidates.map((candidate) => ({
      id: candidate.id,
      name: candidate.name,
      email: candidate.email,

      jobTitle: candidate.JobDescription
        ? candidate.JobDescription.title
        : null,

      overallScore: candidate.ResumeAnalysis
        ? candidate.ResumeAnalysis.overallScore
        : null,

      recommendation: candidate.ResumeAnalysis
        ? candidate.ResumeAnalysis.recommendation
        : null,

      uploadedAt: candidate.createdAt,
    }));
    if (
  sort === "overallScore" ||
  sort === "recommendation"
) {
  response.sort((a, b) => {

    let first = a[sort];
    let second = b[sort];

    if (first == null) first = "";
    if (second == null) second = "";

    if (sort === "overallScore") {

      return order.toLowerCase() === "asc"
        ? first - second
        : second - first;

    }

    return order.toLowerCase() === "asc"
      ? first.localeCompare(second)
      : second.localeCompare(first);

  });
}

    res.status(200).json({
  candidates: response,
  totalCandidates,
  currentPage: pageNumber,
  totalPages: Math.ceil(totalCandidates / limitNumber),
  limit: limitNumber,
});
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error fetching candidates",
    });
  }
};

const getCandidateById = async (req, res) => {
  try {
    const candidate = await Candidate.findOne({
      where: {
        id: req.params.id,
      },
    });

    if (!candidate) {
      return res.status(404).json({
        message: "Candidate not found",
      });
    }

    const job = await JobDescription.findByPk(candidate.jobId);

    const analysis = await ResumeAnalysis.findOne({
      where: {
        candidateId: candidate.id,
      },
    });

    res.status(200).json({
      candidate,
      job,
      analysis,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  uploadCandidate,
  getCandidates,
  getCandidateById,
  semanticSearchCandidates,
  backfillCandidateEmbeddings,
};