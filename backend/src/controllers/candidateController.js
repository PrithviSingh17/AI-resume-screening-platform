const Candidate = require("../models/Candidate");
const { extractText } = require("../services/pdfService");
const ResumeAnalysis = require("../models/ResumeAnalysis");
const JobDescription = require("../models/JobDescription");
const { analyzeResume } = require("../services/geminiService");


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
    const candidates = await Candidate.findAll({
      where: {
        uploadedBy: req.user.id,
      },
      order: [["createdAt", "DESC"]],
    });

    res.json(candidates);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error fetching candidates",
    });
  }
};

const getCandidateById = async (req, res) => {
    try {
        const candidate = await Candidate.findByPk(req.params.id);

        if (!candidate) {
            return res.status(404).json({
                message: "Candidate not found"
            });
        }

        const job = await JobDescription.findByPk(candidate.jobId);

        const analysis = await ResumeAnalysis.findOne({
            where: {
                candidateId: candidate.id
            }
        });

        res.json({
            candidate,
            job,
            analysis
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Server Error"
        });

    }
};

module.exports = {
  uploadCandidate,
  getCandidates,
  getCandidateById
};