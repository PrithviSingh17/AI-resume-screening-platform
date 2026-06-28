import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { createJob } from "../services/jobService";

function CreateJob() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    department: "",
    experienceLevel: "",
    employmentType: "",
    location: "",
    description: "",
    responsibilities: "",
    requiredQualifications: "",
    preferredQualifications: "",
    skills: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const buildDescription = () => {
    return `
Department / Category:
${form.department || "Not specified"}

Experience Level:
${form.experienceLevel || "Not specified"}

Employment Type:
${form.employmentType || "Not specified"}

Location / Work Mode:
${form.location || "Not specified"}

Job Description:
${form.description}

Key Responsibilities:
${form.responsibilities || "Not specified"}

Required Qualifications:
${form.requiredQualifications || "Not specified"}

Preferred Qualifications:
${form.preferredQualifications || "Not specified"}
`.trim();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      await createJob({
  title: form.title,
  department: form.department,
  experienceLevel: form.experienceLevel,
  employmentType: form.employmentType,
  location: form.location,
  description: form.description,
  responsibilities: form.responsibilities,
  requiredQualifications: form.requiredQualifications,
  preferredQualifications: form.preferredQualifications,
  skills: form.skills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean),
});

      navigate("/jobs");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create job");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 900 }}>
        Create Job
      </Typography>

      <Typography sx={{ color: "#64748b", mt: 0.5, mb: 3 }}>
        Add a role profile that resumes can be matched against.
      </Typography>

      <Paper component="form" onSubmit={handleSubmit} sx={{ p: 3, maxWidth: 900 }}>
        <Stack spacing={2.5}>
          <TextField
            name="title"
            label="Job Title"
            value={form.title}
            onChange={handleChange}
            required
            fullWidth
            placeholder="Sales Executive, HR Recruiter, Data Analyst"
          />

          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <TextField
              name="department"
              label="Department / Category"
              value={form.department}
              onChange={handleChange}
              fullWidth
              placeholder="Sales, Marketing, HR, Finance"
            />

            <TextField
              name="experienceLevel"
              label="Experience Level"
              value={form.experienceLevel}
              onChange={handleChange}
              select
              fullWidth
            >
              <MenuItem value="Entry-level">Entry-level</MenuItem>
              <MenuItem value="Mid-level">Mid-level</MenuItem>
              <MenuItem value="Senior-level">Senior-level</MenuItem>
              <MenuItem value="Manager">Manager</MenuItem>
              <MenuItem value="Director">Director</MenuItem>
            </TextField>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <TextField
              name="employmentType"
              label="Employment Type"
              value={form.employmentType}
              onChange={handleChange}
              select
              fullWidth
            >
              <MenuItem value="Full-time">Full-time</MenuItem>
              <MenuItem value="Part-time">Part-time</MenuItem>
              <MenuItem value="Internship">Internship</MenuItem>
              <MenuItem value="Contract">Contract</MenuItem>
              <MenuItem value="Freelance">Freelance</MenuItem>
            </TextField>

            <TextField
              name="location"
              label="Location / Work Mode"
              value={form.location}
              onChange={handleChange}
              fullWidth
              placeholder="Remote, Hybrid, On-site, New Delhi"
            />
          </Stack>

          <TextField
            name="description"
            label="Job Description"
            value={form.description}
            onChange={handleChange}
            required
            fullWidth
            multiline
            minRows={4}
            placeholder="Briefly describe the role and what the person will do."
          />

          <TextField
            name="responsibilities"
            label="Key Responsibilities"
            value={form.responsibilities}
            onChange={handleChange}
            fullWidth
            multiline
            minRows={3}
            placeholder="Example: Manage leads, coordinate interviews, prepare reports"
          />

          <TextField
            name="requiredQualifications"
            label="Required Qualifications"
            value={form.requiredQualifications}
            onChange={handleChange}
            fullWidth
            multiline
            minRows={3}
            placeholder="Example: 2+ years experience, strong communication, CRM knowledge"
          />

          <TextField
            name="preferredQualifications"
            label="Preferred Qualifications"
            value={form.preferredQualifications}
            onChange={handleChange}
            fullWidth
            multiline
            minRows={3}
            placeholder="Example: Industry experience, certifications, leadership exposure"
          />

          <TextField
            name="skills"
            label="Skills / Keywords"
            value={form.skills}
            onChange={handleChange}
            required
            fullWidth
            placeholder="Communication, CRM, Negotiation, Excel"
            helperText="Separate each skill or keyword with a comma"
          />

          {error && <Alert severity="error">{error}</Alert>}

          <Stack direction="row" spacing={1.5} sx={{ justifyContent: "flex-end" }}>
            <Button
              type="button"
              variant="outlined"
              onClick={() => navigate("/jobs")}
              sx={{ textTransform: "none", fontWeight: 800 }}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{ textTransform: "none", fontWeight: 800 }}
            >
              {loading ? "Creating..." : "Create Job"}
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}

export default CreateJob;