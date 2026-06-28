import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { getCandidates } from "../services/candidateService";

function Candidates() {
  const [candidates, setCandidates] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCandidates({
        search,
        page,
        limit: 10,
      });

      setCandidates(data.candidates || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load candidates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, [page]);

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    fetchCandidates();
  };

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
            Candidates
          </Typography>
          <Typography sx={{ color: "#64748b", mt: 0.5 }}>
            Review uploaded resumes and AI screening results.
          </Typography>
        </Box>

        <Button
          component={Link}
          to="/upload"
          variant="contained"
          sx={{ height: 42, textTransform: "none", fontWeight: 800 }}
        >
          Upload Resume
        </Button>
      </Stack>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Box component="form" onSubmit={handleSearch}>
          <TextField
            fullWidth
            label="Search candidates"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </Box>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper>
        {loading ? (
          <Box sx={{ p: 5, textAlign: "center" }}>
            <CircularProgress />
          </Box>
        ) : candidates.length === 0 ? (
          <Box sx={{ p: 5, textAlign: "center" }}>
            <Typography sx={{ fontWeight: 800 }}>No candidates found</Typography>
            <Typography sx={{ color: "#64748b", mt: 1 }}>
              Upload a resume to see candidate screening results here.
            </Typography>
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Job</TableCell>
                <TableCell>Score</TableCell>
                <TableCell>Recommendation</TableCell>
                <TableCell>Uploaded</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>

            <TableBody>
              {candidates.map((candidate) => (
                <TableRow key={candidate.id}>
                  <TableCell sx={{ fontWeight: 800 }}>{candidate.name}</TableCell>
                  <TableCell>{candidate.email}</TableCell>
                  <TableCell>{candidate.jobTitle || "Not assigned"}</TableCell>
                  <TableCell>
                    {candidate.overallScore !== null
                      ? `${candidate.overallScore}%`
                      : "Pending"}
                  </TableCell>
                  <TableCell>
                    {candidate.recommendation ? (
                      <Chip label={candidate.recommendation} size="small" />
                    ) : (
                      "Pending"
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date(candidate.uploadedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      component={Link}
                      to={`/candidates/${candidate.id}`}
                      size="small"
                      sx={{ textTransform: "none", fontWeight: 800 }}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Paper>

      <Stack direction="row" justifyContent="flex-end" spacing={1.5} sx={{ mt: 2 }}>
        <Button
          disabled={page <= 1}
          onClick={() => setPage((current) => current - 1)}
        >
          Previous
        </Button>

        <Typography sx={{ alignSelf: "center" }}>
          Page {page} of {totalPages}
        </Typography>

        <Button
          disabled={page >= totalPages}
          onClick={() => setPage((current) => current + 1)}
        >
          Next
        </Button>
      </Stack>
    </Box>
  );
}

export default Candidates;