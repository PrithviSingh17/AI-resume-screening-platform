const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const JobDescription = sequelize.define(
  "JobDescription",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    department: {
  type: DataTypes.STRING,
  allowNull: true,
},

experienceLevel: {
  type: DataTypes.STRING,
  allowNull: true,
},

employmentType: {
  type: DataTypes.STRING,
  allowNull: true,
},

location: {
  type: DataTypes.STRING,
  allowNull: true,
},

responsibilities: {
  type: DataTypes.TEXT,
  allowNull: true,
},

requiredQualifications: {
  type: DataTypes.TEXT,
  allowNull: true,
},

preferredQualifications: {
  type: DataTypes.TEXT,
  allowNull: true,
},

    skills: {
      type: DataTypes.JSON,
      allowNull: false,
    },

    createdBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = JobDescription;