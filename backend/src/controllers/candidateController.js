const Candidate = require("../models/Candidate");
const { extractText } = require("../services/pdfService");
const ResumeAnalysis = require("../models/ResumeAnalysis");
const JobDescription = require("../models/JobDescription");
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
    

    const candidate = await Candidate.create({
      name,
      email,
      jobId,
      uploadedBy: req.user.id,
      resumeUrl: req.file.path,
      resumeText
    });

    const job = await JobDescription.findByPk(jobId);

if (!job) {
    return res.status(404).json({
        message: "Job Description not found"
    });
}

const analysis = await analyzeResume(
    resumeText,
    `
Title:
${job.title}

Description:
${job.description}

Required Skills:
${job.skills.join(", ")}
`
);

await ResumeAnalysis.create({
    candidateId: candidate.id,
    jobId,

    overallScore: analysis.overallScore,
    skillScore: analysis.skillScore,
    experienceScore: analysis.experienceScore,
    educationScore: analysis.educationScore,

    strengths: analysis.strengths,
    weaknesses: analysis.weaknesses,
    missingSkills: analysis.missingSkills,

    interviewQuestions: analysis.interviewQuestions,

    summary: analysis.summary,

    recommendation: analysis.recommendation
});

    return res.status(201).json({
    message: "Resume uploaded and analyzed successfully",
    candidate,
    analysis
});
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Upload failed",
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

const whereClause = {
  uploadedBy: req.user.id,
};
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
    uploadedBy: req.user.id,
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
  getCandidateById
};