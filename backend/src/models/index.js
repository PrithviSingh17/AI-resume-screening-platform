const User = require("./User");
const JobDescription = require("./JobDescription");
const Candidate = require("./Candidate");
const ResumeAnalysis = require("./ResumeAnalysis");

// User → Jobs
User.hasMany(JobDescription, {
    foreignKey: "createdBy"
});

JobDescription.belongsTo(User, {
    foreignKey: "createdBy"
});

// User → Candidates
User.hasMany(Candidate, {
    foreignKey: "uploadedBy"
});

Candidate.belongsTo(User, {
    foreignKey: "uploadedBy"
});

// Job → Candidates
JobDescription.hasMany(Candidate, {
    foreignKey: "jobId"
});

Candidate.belongsTo(JobDescription, {
    foreignKey: "jobId"
});

// Candidate → ResumeAnalysis
Candidate.hasOne(ResumeAnalysis, {
    foreignKey: "candidateId"
});

ResumeAnalysis.belongsTo(Candidate, {
    foreignKey: "candidateId"
});

module.exports = {
    User,
    JobDescription,
    Candidate,
    ResumeAnalysis
};