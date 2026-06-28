import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AutoAwesome from "@mui/icons-material/AutoAwesome";
import LockOutlined from "@mui/icons-material/LockOutlined";
import MailOutlined from "@mui/icons-material/MailOutlined";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { loginUser, registerUser } from "../services/authService";

function Login() {
    const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const isSignup = mode === "signup";

  const copy = useMemo(
    () =>
      isSignup
        ? {
            eyebrow: "Create workspace",
            title: "Start screening resumes with AI.",
            text: "Create your RecruitAI account and begin matching resumes against job descriptions.",
            button: "Create account",
            switchText: "Already have an account?",
            switchAction: "Sign in",
          }
        : {
            eyebrow: "Welcome back",
            title: "Sign in to your recruiting command center.",
            text: "Review candidates, manage jobs, and continue your AI-powered screening workflow.",
            button: "Sign in",
            switchText: "New to RecruitAI?",
            switchAction: "Create account",
          },
    [isSignup]
  );

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isSignup) {
        await registerUser(form);
      }

      const response = await loginUser({
        email: form.email,
        password: form.password,
      });

      login(response);
navigate("/dashboard");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Authentication failed. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "0.95fr 1.05fr" },
        bgcolor: "#f6f7fb",
      }}
    >
      <Box
        sx={{
          p: { xs: 3, md: 6 },
          bgcolor: "#0b1020",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 6,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: "10px",
              display: "grid",
              placeItems: "center",
              background: "linear-gradient(135deg, #38bdf8, #8b5cf6)",
            }}
          >
            <AutoAwesome fontSize="small" />
          </Box>
          <Typography sx={{ fontSize: 20, fontWeight: 900 }}>RecruitAI</Typography>
        </Stack>

        <Box sx={{ maxWidth: 620 }}>
          <Typography
            sx={{
              color: "#7dd3fc",
              fontSize: 13,
              fontWeight: 900,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            AI resume screening
          </Typography>

          <Typography
            component="h1"
            sx={{
              mt: 2,
              mb: 2,
              color: "#fff",
              fontSize: { xs: 38, md: 56 },
              lineHeight: 1.02,
              fontWeight: 950,
              letterSpacing: 0,
            }}
          >
            Find qualified candidates without drowning in resumes.
          </Typography>

          <Typography sx={{ color: "#cbd5e1", fontSize: 17, lineHeight: 1.75 }}>
            Upload resumes, compare them with job descriptions, generate match
            scores, and prepare interview questions from one focused workspace.
          </Typography>
        </Box>

        <Stack
          spacing={1.5}
          sx={{
            p: 2.25,
            borderRadius: "12px",
            bgcolor: "rgba(255, 255, 255, 0.07)",
            border: "1px solid rgba(255, 255, 255, 0.12)",
          }}
        >
          {["Create job description", "Upload candidate resume", "Review AI match analysis"].map(
            (item, index) => (
              <Stack key={item} direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: "9px",
                    display: "grid",
                    placeItems: "center",
                    bgcolor: "rgba(56, 189, 248, 0.16)",
                    color: "#7dd3fc",
                    fontSize: 12,
                    fontWeight: 900,
                  }}
                >
                  {String(index + 1).padStart(2, "0")}
                </Box>
                <Typography sx={{ color: "#e5e7eb", fontSize: 14, fontWeight: 800 }}>
                  {item}
                </Typography>
              </Stack>
            )
          )}
        </Stack>
      </Box>

      <Box sx={{ p: { xs: 3, md: 6 }, display: "grid", placeItems: "center" }}>
        <Paper
          elevation={0}
          component="form"
          onSubmit={handleSubmit}
          sx={{
            width: "100%",
            maxWidth: 480,
            p: { xs: 3, md: 4 },
            borderRadius: "14px",
            border: "1px solid #e5e7eb",
            boxShadow: "0 24px 70px rgba(15, 23, 42, 0.08)",
          }}
        >
          <Typography
            sx={{
              color: "#2563eb",
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            {copy.eyebrow}
          </Typography>

          <Typography
            component="h2"
            sx={{
              mt: 1,
              color: "#111827",
              fontSize: 30,
              lineHeight: 1.15,
              fontWeight: 950,
              letterSpacing: 0,
            }}
          >
            {copy.title}
          </Typography>

          <Typography sx={{ mt: 1, mb: 3, color: "#64748b", lineHeight: 1.6 }}>
            {copy.text}
          </Typography>

          <Stack spacing={2}>
            {isSignup && (
              <TextField
                name="name"
                label="Name"
                value={form.name}
                onChange={handleChange}
                required
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlined fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
            )}

            <TextField
              name="email"
              label="Email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <MailOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              name="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
              required
              fullWidth
              inputProps={{ minLength: 6 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlined fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword((current) => !current)}>
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Stack>

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
            sx={{
              mt: 3,
              height: 48,
              borderRadius: "10px",
              bgcolor: "#111827",
              fontWeight: 900,
              textTransform: "none",
              "&:hover": { bgcolor: "#020617" },
            }}
          >
            {loading ? "Please wait..." : copy.button}
          </Button>

          <Typography sx={{ mt: 2.25, color: "#64748b", textAlign: "center", fontSize: 14 }}>
            {copy.switchText}
            <Button
              type="button"
              onClick={() => {
                setMode((current) => (current === "login" ? "signup" : "login"));
                setError("");
              }}
              sx={{ ml: 0.5, minWidth: 0, p: 0, fontWeight: 900, textTransform: "none" }}
            >
              {copy.switchAction}
            </Button>
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
}

export default Login;