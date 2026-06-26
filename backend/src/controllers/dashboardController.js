const ResumeAnalysis = require("../models/ResumeAnalysis");
const Candidate = require("../models/Candidate");
const JobDescription = require("../models/JobDescription");

const getDashboardSummary = async (req, res) => {
  try {

    const candidates = await Candidate.findAll({
      where: {
        uploadedBy: req.user.id
      }
    });

    const candidateIds = candidates.map(c => c.id);

    const analyses = await ResumeAnalysis.findAll({
      where: {
        candidateId: candidateIds
      }
    });

    const totalCandidates = candidates.length;

    const averageScore =
      analyses.length === 0
        ? 0
        : Math.round(
            analyses.reduce(
              (sum, analysis) => sum + analysis.overallScore,
              0
            ) / analyses.length
          );

    const hire = analyses.filter(
      a => a.recommendation === "Hire"
    ).length;

    const consider = analyses.filter(
      a => a.recommendation === "Consider"
    ).length;

    const reject = analyses.filter(
      a => a.recommendation === "Reject"
    ).length;

    return res.json({
      totalCandidates,
      averageScore,
      hire,
      consider,
      reject
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Server Error"
    });

  }
};
const getDashboardAnalytics = async (req, res) => {
  try {

    const candidates = await Candidate.findAll({
      where: {
        uploadedBy: req.user.id
      },
      order: [["createdAt", "DESC"]]
    });

    const candidateIds = candidates.map(candidate => candidate.id);

    const analyses = await ResumeAnalysis.findAll({
      where: {
        candidateId: candidateIds
      }
    });

    const recommendationDistribution = {
      Hire: 0,
      Consider: 0,
      Reject: 0
    };

    const scoreDistribution = {
      "90-100": 0,
      "80-89": 0,
      "70-79": 0,
      "Below70": 0
    };

    const missingSkillCount = {};

    analyses.forEach((analysis) => {

      recommendationDistribution[analysis.recommendation]++;

      const score = analysis.overallScore;

      if (score >= 90)
        scoreDistribution["90-100"]++;

      else if (score >= 80)
        scoreDistribution["80-89"]++;

      else if (score >= 70)
        scoreDistribution["70-79"]++;

      else
        scoreDistribution["Below70"]++;

      analysis.missingSkills.forEach(skill => {

        if (!missingSkillCount[skill]) {

          missingSkillCount[skill] = 0;

        }

        missingSkillCount[skill]++;

      });

    });

    const topMissingSkills = Object.entries(missingSkillCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([skill, count]) => ({
        skill,
        count
      }));

    const topRequiredSkills = {};

    const jobs = await JobDescription.findAll({
      where: {
        createdBy: req.user.id
      }
    });

    jobs.forEach(job => {

      job.skills.forEach(skill => {

        if (!topRequiredSkills[skill]) {

          topRequiredSkills[skill] = 0;

        }

        topRequiredSkills[skill]++;

      });

    });

    const requiredSkills = Object.entries(topRequiredSkills)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([skill, count]) => ({
        skill,
        count
      }));

    const recentCandidates = candidates
      .slice(0, 5)
      .map(candidate => ({
        id: candidate.id,
        name: candidate.name,
        email: candidate.email,
        uploadedAt: candidate.createdAt
      }));

    res.json({
      recommendationDistribution,
      scoreDistribution,
      topMissingSkills,
      topRequiredSkills: requiredSkills,
      recentCandidates
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Server Error"
    });

  }
};

module.exports = {
  getDashboardSummary,
  getDashboardAnalytics
};