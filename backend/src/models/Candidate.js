const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Candidate = sequelize.define(
  "Candidate",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    resumeUrl: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    jobId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    uploadedBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    resumeText: {
    type: DataTypes.TEXT,
    allowNull: true
},
resumeEmbedding: {
  type: DataTypes.JSONB,
  allowNull: true,
},
  },
  {
    timestamps: true,
  }
);

module.exports = Candidate;