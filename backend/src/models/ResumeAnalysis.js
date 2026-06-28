const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const ResumeAnalysis = sequelize.define(
  "ResumeAnalysis",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    candidateId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    jobId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    overallScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    skillScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    experienceScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    educationScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    estimatedExperienceYears: {
  type: DataTypes.FLOAT,
  allowNull: true,
},

    strengths: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    weaknesses: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    missingSkills: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    interviewQuestions: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    recommendation: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    summary: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    
    prompt: {
    type: DataTypes.TEXT,
    allowNull: true
},


rawResponse: {
    type: DataTypes.TEXT,
    allowNull: true
}
  },
  {
    timestamps: true,
  }
);

module.exports = ResumeAnalysis;