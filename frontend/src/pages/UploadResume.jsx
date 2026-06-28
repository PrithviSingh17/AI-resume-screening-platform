import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { getJobs } from "../services/jobService";
import { uploadCandidate } from "../services/candidateService";

function UploadResume() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    jobId: "",
    resume: null,
  });

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setJobsLoading(true);
        const data = await getJobs();
        setJobs(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load jobs");
      } finally {
        setJobsLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleFileChange = (event) => {
    setForm((current) => ({
      ...current,
      resume: event.target.files[0],
    }));
  };

  const handleSubmit = async (event) => {
  event.preventDefault();

  if (loading) return;

  if (!form.resume) {
    setError("Please select a PDF resume");
    return;
  }

  try {
    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("email", form.email);
    formData.append("jobId", form.jobId);
    formData.append("resume", form.resume);

    const data = await uploadCandidate(formData);

    navigate(`/candidates/${data.candidate.id}`);
  } catch (err) {
    setError(err.response?.data?.message || "Failed to upload resume");
  } finally {
    setLoading(false);
  }
};

  if (jobsLoading) {
    return (
      <Box sx={{ p: 5, textAlign: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 900 }}>
        Upload Resume
      </Typography>

      <Typography sx={{ color: "#64748b", mt: 0.5, mb: 3 }}>
        Upload a candidate resume and match it with a job description.
      </Typography>

      <Paper component="form" onSubmit={handleSubmit} sx={{ p: 3, maxWidth: 760 }}>
        <Stack spacing={2.5}>
          <TextField
            name="name"
            label="Candidate Name"
            value={form.name}
            onChange={handleChange}
            required
            fullWidth
          />

          <TextField
            name="email"
            label="Candidate Email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
            fullWidth
          />

          <TextField
            name="jobId"
            label="Select Job"
            value={form.jobId}
            onChange={handleChange}
            required
            fullWidth
            select
          >
            {jobs.map((job) => (
              <MenuItem key={job.id} value={job.id}>
  {job.title}
  {job.experienceLevel ? ` · ${job.experienceLevel}` : ""}
  {job.department ? ` · ${job.department}` : ""}
</MenuItem>
            ))}
          </TextField>

          <Button
            variant="outlined"
            component="label"
            sx={{
              height: 48,
              textTransform: "none",
              fontWeight: 800,
              justifyContent: "flex-start",
            }}
          >
            {form.resume ? form.resume.name : "Choose PDF Resume"}
            <input
              type="file"
              accept="application/pdf"
              hidden
              onChange={handleFileChange}
            />
          </Button>

          {jobs.length === 0 && (
            <Alert severity="warning">
              Create a job before uploading a resume.
            </Alert>
          )}

          {error && <Alert severity="error">{error}</Alert>}

          <Stack
            direction="row"
            spacing={1.5}
            sx={{ justifyContent: "flex-end" }}
          >
            <Button
              type="button"
              variant="outlined"
              onClick={() => navigate("/candidates")}
              sx={{ textTransform: "none", fontWeight: 800 }}
            >
              Cancel
            </Button>

            <Button
  type="submit"
  variant="contained"
  disabled={loading || jobs.length === 0 || !form.resume || !form.jobId}
  sx={{ textTransform: "none", fontWeight: 800 }}
>
  {loading ? "Analyzing..." : "Upload and Analyze"}
</Button>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}

export default UploadResume;