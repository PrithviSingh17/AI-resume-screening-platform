import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { getJobs } from "../services/jobService";
import { Link } from "react-router-dom";

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getJobs();
        setJobs(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load jobs");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900 }}>
            Jobs
          </Typography>
          <Typography sx={{ color: "#64748b", mt: 0.5 }}>
            Job descriptions used for resume matching.
          </Typography>
        </Box>

        <Button
  component={Link}
  to="/jobs/new"
  variant="contained"
  sx={{ height: 42, textTransform: "none", fontWeight: 800 }}
>
  Add Job
</Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ p: 5, textAlign: "center" }}>
          <CircularProgress />
        </Box>
      ) : jobs.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: "center" }}>
          <Typography sx={{ fontWeight: 800 }}>No jobs found</Typography>
          <Typography sx={{ color: "#64748b", mt: 1 }}>
            Create a job description before uploading resumes.
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={2}>
          {jobs.map((job) => (
            <Paper key={job.id} sx={{ p: 3 }}>
              <Stack
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                spacing={2}
              >
                <Box>
                  <Typography sx={{ fontSize: 20, fontWeight: 900 }}>
                    {job.title}
                  </Typography>

                  <Typography sx={{ color: "#64748b", mt: 1 }}>
                    {job.description}
                  </Typography>

                  <Typography sx={{ color: "#2563eb", mt: 2, fontWeight: 800 }}>
                    Skills: {Array.isArray(job.skills) ? job.skills.join(", ") : job.skills}
                  </Typography>
                </Box>

                <Typography sx={{ color: "#94a3b8", whiteSpace: "nowrap" }}>
                  {new Date(job.createdAt).toLocaleDateString()}
                </Typography>
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </Box>
  );
}

export default Jobs;