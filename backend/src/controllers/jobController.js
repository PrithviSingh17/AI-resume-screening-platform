const JobDescription = require("../models/JobDescription");

const createJob = async (req, res) => {
  try {
    const {
      title,
      department,
      experienceLevel,
      employmentType,
      location,
      description,
      responsibilities,
      requiredQualifications,
      preferredQualifications,
      skills,
    } = req.body;

    const job = await JobDescription.create({
      title,
      department,
      experienceLevel,
      employmentType,
      location,
      description,
      responsibilities,
      requiredQualifications,
      preferredQualifications,
      skills,
      createdBy: req.user.id,
    });

    res.status(201).json(job);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error creating job",
    });
  }
};

const getAllJobs = async (req, res) => {
  try {
    const jobs = await JobDescription.findAll({
  order: [["createdAt", "DESC"]],
});
    res.json(jobs);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error fetching jobs",
    });
  }
};

const getJobById = async (req, res) => {
  try {
    const job = await JobDescription.findOne({
      where: {
        id: req.params.id,
        createdBy: req.user.id,
      },
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    res.json(job);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error fetching job",
    });
  }
};

const deleteJob = async (req, res) => {
  try {
    const job = await JobDescription.findOne({
      where: {
        id: req.params.id,
        createdBy: req.user.id,
      },
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    await job.destroy();

    res.json({
      message: "Job deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Error deleting job",
    });
  }
};

module.exports = {
  createJob,
  getAllJobs,
  getJobById,
  deleteJob,
};