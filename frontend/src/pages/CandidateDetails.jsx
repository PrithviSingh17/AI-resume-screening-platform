import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { getCandidateById } from "../services/candidateService";

const API_BASE_URL = "http://localhost:5000";

function CandidateDetails() {
  const { id } = useParams();

  const [candidate, setCandidate] = useState(null);
  const [job, setJob] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCandidate = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getCandidateById(id);

        setCandidate(data.candidate);
        setJob(data.job);
        setAnalysis(data.analysis);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load candidate");
      } finally {
        setLoading(false);
      }
    };

    fetchCandidate();
  }, [id]);

  const resumeUrl = useMemo(() => {
    if (!candidate?.resumeUrl) return "";

    const cleanPath = candidate.resumeUrl.replaceAll("\\", "/");
    const fileName = cleanPath.split("/").pop();

    return `${API_BASE_URL}/uploads/${fileName}`;
  }, [candidate]);

  if (loading) {
    return (
      <Box sx={{ p: 5, textAlign: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!candidate) {
    return <Alert severity="warning">Candidate not found</Alert>;
  }

  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        sx={{
          mb: 3,
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900 }}>
            {candidate.name}
          </Typography>
          <Typography sx={{ color: "#64748b", mt: 0.5 }}>
            {candidate.email}
          </Typography>
        </Box>

        <Button
          component={Link}
          to="/candidates"
          variant="outlined"
          sx={{ height: 42, textTransform: "none", fontWeight: 800 }}
        >
          Back to Candidates
        </Button>
      </Stack>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={5}>
          <Stack spacing={2}>
            <Paper sx={{ p: 3 }}>
              <Typography sx={{ fontSize: 18, fontWeight: 900, mb: 2 }}>
                Candidate Summary
              </Typography>

              <Typography sx={{ color: "#64748b" }}>
                Job: {job?.title || "Not assigned"}
              </Typography>

              <Typography sx={{ color: "#64748b", mt: 1 }}>
                Uploaded: {new Date(candidate.createdAt).toLocaleDateString()}
              </Typography>

              {analysis && (
                <>
                  <Typography sx={{ mt: 2, fontWeight: 900 }}>
                    Overall Score: {analysis.overallScore ?? "Pending"}%
                  </Typography>

                  {analysis.recommendation && (
                    <Chip
                      label={analysis.recommendation}
                      sx={{ mt: 2 }}
                    />
                  )}
                </>
              )}
            </Paper>

            {analysis && (
              <Paper sx={{ p: 3 }}>
                <Typography sx={{ fontSize: 18, fontWeight: 900, mb: 2 }}>
                  AI Analysis
                </Typography>

                <Typography sx={{ color: "#64748b", mb: 2 }}>
                  {analysis.summary || "No summary available."}
                </Typography>

                <Typography sx={{ fontWeight: 800 }}>Missing Skills</Typography>
                <Typography sx={{ color: "#64748b", mt: 1 }}>
                  {Array.isArray(analysis.missingSkills)
                    ? analysis.missingSkills.join(", ")
                    : "None listed"}
                </Typography>
              </Paper>
            )}
          </Stack>
        </Grid>

        <Grid item xs={12} lg={7}>
          <Paper sx={{ p: 2, height: "78vh" }}>
            <Typography sx={{ fontSize: 18, fontWeight: 900, mb: 2 }}>
              Resume PDF
            </Typography>

            {resumeUrl ? (
              <iframe
                src={resumeUrl}
                title="Candidate Resume"
                style={{
                  width: "100%",
                  height: "calc(100% - 40px)",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              />
            ) : (
              <Alert severity="info">No resume file found.</Alert>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default CandidateDetails;