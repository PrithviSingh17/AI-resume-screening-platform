import { useState } from "react";
import { Link } from "react-router-dom";
import AutoAwesome from "@mui/icons-material/AutoAwesome";
import PsychologyOutlined from "@mui/icons-material/PsychologyOutlined";
import Search from "@mui/icons-material/Search";
import UploadFile from "@mui/icons-material/UploadFile";
import WorkOutlineOutlined from "@mui/icons-material/WorkOutlineOutlined";
import { semanticSearchCandidates } from "../services/candidateService";

function Dashboard() {
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async (event) => {
    event.preventDefault();

    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    try {
      setSearching(true);

      const data = await semanticSearchCandidates(trimmedQuery);
      setSearchResults(data.candidates || []);
    } catch (error) {
      console.error("Semantic search failed", error);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div style={styles.page}>
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <div style={styles.badge}>
            <AutoAwesome fontSize="small" />
            <span>AI-powered candidate screening</span>
          </div>

          <h2 style={styles.heroTitle}>
            Find the right candidate faster with RecruitAI.
          </h2>

          <p style={styles.heroText}>
            Upload resumes, match them against job descriptions, score candidate
            fit, detect missing skills, and generate interview questions from
            one focused workspace.
          </p>

          <div style={styles.heroActions}>
            <Link to="/upload" style={styles.primaryButton}>
              <UploadFile fontSize="small" />
              <span>Upload Resume</span>
            </Link>

            <Link to="/jobs" style={styles.secondaryButton}>
              <WorkOutlineOutlined fontSize="small" />
              <span>Create Job</span>
            </Link>
          </div>
        </div>

        <div style={styles.visualPanel}>
          <div style={styles.pipelineHeader}>
            <div>
              <p style={styles.pipelineEyebrow}>Live workflow</p>
              <h3 style={styles.pipelineTitle}>Resume analysis pipeline</h3>
            </div>
            <PsychologyOutlined fontSize="small" />
          </div>

          <div style={styles.pipelineSteps}>
            <PipelineStep number="01" title="Upload PDF" text="Recruiter submits a resume for a selected job." />
            <PipelineStep number="02" title="Extract text" text="Backend parses resume content from the uploaded file." />
            <PipelineStep number="03" title="Analyze fit" text="Gemini compares resume content with job requirements." />
            <PipelineStep number="04" title="Save insights" text="Scores, gaps, summary and questions are stored." />
          </div>

          <div style={styles.aiInsight}>
            <Search fontSize="small" />
            <span>Search candidates using role, skills, gaps, or interview readiness.</span>
          </div>
        </div>
      </section>

      <section style={styles.askPanel}>
        <div style={styles.askHeader}>
          <div>
            <p style={styles.sectionEyebrow}>Ask RecruitAI</p>
            <h3 style={styles.sectionTitle}>Search talent in plain English</h3>
          </div>

          <span style={styles.futureTag}>Smart search</span>
        </div>

        <form style={styles.searchBar} onSubmit={handleSearch}>
          <Search style={styles.searchIcon} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find React developers with Docker, AWS and 2 years experience"
            style={styles.searchInput}
          />
          <button type="submit" style={styles.searchButton}>
            Search
          </button>
        </form>

        <div style={styles.promptChips}>
          {["High score candidates", "React + AWS", "Missing Docker", "Interview ready"].map((item) => (
            <button
              key={item}
              type="button"
              style={styles.promptChip}
              onClick={() => setQuery(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {searching ? (
          <p style={styles.emptyText}>Searching candidates...</p>
        ) : searchResults.length > 0 ? (
          <div style={styles.searchResults}>
            {searchResults.map((candidate) => (
              <Link
                key={candidate.id}
                to={`/candidates/${candidate.id}`}
                style={styles.resultRow}
              >
                <div>
                  <p style={styles.rowTitle}>{candidate.name}</p>
                  <span style={styles.rowMeta}>
                    {candidate.jobTitle || "No job title"}
                    {candidate.estimatedExperienceYears
                      ? ` · ${candidate.estimatedExperienceYears} years`
                      : ""}
                  </span>
                </div>

                
              </Link>
            ))}
          </div>
        ) : query.trim() ? (
          <p style={styles.emptyText}>No semantic matches found yet.</p>
        ) : null}
      </section>
    </div>
  );
}

function PipelineStep({ number, title, text }) {
  return (
    <div style={styles.pipelineStep}>
      <span style={styles.pipelineNumber}>{number}</span>
      <div>
        <p style={styles.pipelineStepTitle}>{title}</p>
        <span style={styles.pipelineStepText}>{text}</span>
      </div>
    </div>
  );
}

const styles = {
  page: { display: "grid", gap: "24px" },
  hero: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.15fr) minmax(360px, 0.85fr)",
    gap: "28px",
    alignItems: "stretch",
  },
  heroContent: {
    padding: "36px",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    background: "#ffffff",
    boxShadow: "0 18px 50px rgba(15, 23, 42, 0.06)",
  },
  badge: {
    width: "fit-content",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 12px",
    borderRadius: "999px",
    background: "#eef6ff",
    color: "#2563eb",
    fontSize: "13px",
    fontWeight: 750,
  },
  heroTitle: {
    margin: "22px 0 14px",
    maxWidth: "720px",
    color: "#0f172a",
    fontSize: "48px",
    lineHeight: 1.04,
    fontWeight: 850,
    letterSpacing: 0,
  },
  heroText: {
    maxWidth: "680px",
    color: "#64748b",
    fontSize: "17px",
    lineHeight: 1.7,
  },
  heroActions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    marginTop: "28px",
  },
  primaryButton: {
    height: "44px",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "0 16px",
    borderRadius: "8px",
    background: "#111827",
    color: "#ffffff",
    textDecoration: "none",
    fontWeight: 750,
  },
  secondaryButton: {
    height: "44px",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "0 16px",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#111827",
    border: "1px solid #e5e7eb",
    textDecoration: "none",
    fontWeight: 750,
  },
  visualPanel: {
    padding: "22px",
    borderRadius: "12px",
    background: "#0b1020",
    color: "#ffffff",
    boxShadow: "0 18px 50px rgba(15, 23, 42, 0.14)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    display: "grid",
    alignContent: "center",
    gap: "18px",
  },
  pipelineHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "16px",
    paddingBottom: "18px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
  },
  pipelineEyebrow: {
    margin: 0,
    color: "#93c5fd",
    fontSize: "12px",
    fontWeight: 800,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },
  pipelineTitle: {
    margin: "6px 0 0",
    color: "#ffffff",
    fontSize: "24px",
    lineHeight: 1.15,
    fontWeight: 850,
  },
  pipelineSteps: { display: "grid", gap: "14px" },
  pipelineStep: {
    display: "grid",
    gridTemplateColumns: "42px minmax(0, 1fr)",
    gap: "12px",
    padding: "14px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.07)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
  },
  pipelineNumber: {
    width: "34px",
    height: "34px",
    borderRadius: "9px",
    display: "grid",
    placeItems: "center",
    background: "rgba(56, 189, 248, 0.16)",
    color: "#7dd3fc",
    fontSize: "12px",
    fontWeight: 900,
  },
  pipelineStepTitle: {
    margin: 0,
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: 850,
  },
  pipelineStepText: {
    display: "block",
    marginTop: "3px",
    color: "#cbd5e1",
    fontSize: "13px",
    lineHeight: 1.5,
  },
  aiInsight: {
    display: "flex",
    gap: "10px",
    padding: "14px",
    borderRadius: "10px",
    background: "rgba(56, 189, 248, 0.1)",
    color: "#dbeafe",
    lineHeight: 1.55,
    fontSize: "14px",
  },
  askPanel: {
    padding: "24px",
    borderRadius: "12px",
    background: "#ffffff",
    border: "1px solid #e5e7eb",
  },
  askHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "16px",
    marginBottom: "18px",
  },
  sectionEyebrow: {
    margin: 0,
    color: "#64748b",
    fontSize: "12px",
    fontWeight: 800,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },
  sectionTitle: {
    margin: "4px 0 0",
    color: "#111827",
    fontSize: "20px",
    fontWeight: 850,
  },
  futureTag: {
    padding: "7px 10px",
    borderRadius: "999px",
    background: "#f5f3ff",
    color: "#7c3aed",
    fontSize: "12px",
    fontWeight: 800,
  },
  searchBar: {
    display: "grid",
    gridTemplateColumns: "24px minmax(0, 1fr) auto",
    alignItems: "center",
    gap: "10px",
    padding: "10px",
    borderRadius: "10px",
    border: "1px solid #dbe2ea",
    background: "#f8fafc",
  },
  searchIcon: { color: "#64748b", marginLeft: "4px" },
  searchInput: {
    height: "42px",
    border: 0,
    outline: 0,
    background: "transparent",
    color: "#111827",
    fontSize: "15px",
  },
  searchButton: {
    height: "42px",
    padding: "0 18px",
    border: 0,
    borderRadius: "8px",
    background: "#2563eb",
    color: "#ffffff",
    fontWeight: 800,
    cursor: "pointer",
  },
  promptChips: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "14px",
  },
  promptChip: {
    padding: "8px 11px",
    borderRadius: "999px",
    border: "1px solid #e5e7eb",
    background: "#ffffff",
    color: "#475569",
    fontWeight: 700,
    cursor: "pointer",
  },
  searchResults: {
    display: "grid",
    gap: "10px",
    marginTop: "18px",
  },
  resultRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "16px",
    padding: "14px",
    borderRadius: "10px",
    border: "1px solid #edf0f4",
    color: "inherit",
    textDecoration: "none",
  },
  rowTitle: {
    margin: 0,
    color: "#111827",
    fontWeight: 800,
  },
  rowMeta: {
    color: "#64748b",
    fontSize: "13px",
  },
  emptyText: {
    margin: "16px 0 0",
    color: "#64748b",
    lineHeight: 1.6,
  },
};

export default Dashboard;