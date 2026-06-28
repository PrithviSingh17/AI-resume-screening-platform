import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AddCircleOutlineOutlined from "@mui/icons-material/AddCircleOutlineOutlined";
import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import Logout from "@mui/icons-material/Logout";
import Search from "@mui/icons-material/Search";
import WorkOutlineOutlined from "@mui/icons-material/WorkOutlineOutlined";
const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: DashboardOutlined },
  { label: "Candidates", path: "/candidates", icon: GroupsOutlined },
  { label: "Jobs", path: "/jobs", icon: WorkOutlineOutlined },
  { label: "Upload Resume", path: "/upload", icon: AddCircleOutlineOutlined },
];

function DashboardLayout() {
    const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const pageTitle =
    navItems.find((item) => location.pathname.startsWith(item.path))?.label ||
    "RecruitAI";

  const handleLogout = () => {
  logout();
  navigate("/login");
};

  return (
    <div style={styles.shell}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <div style={styles.brandMark}>
            <DescriptionOutlined fontSize="small" />
          </div>

          <div>
            <p style={styles.brandName}>RecruitAI</p>
            <span style={styles.brandSubtext}>AI Resume Screening</span>
          </div>
        </div>

        <nav style={styles.nav}>
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                style={({ isActive }) => ({
                  ...styles.navLink,
                  ...(isActive ? styles.navLinkActive : {}),
                })}
              >
                <Icon fontSize="small" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div style={styles.sidebarFooter}>
          <div style={styles.aiHint}>
            <Search fontSize="small" />
            <span>Ask RecruitAI to find matching talent faster.</span>
          </div>
        </div>
      </aside>

      <div style={styles.mainArea}>
        <header style={styles.topbar}>
          <div>
            <p style={styles.eyebrow}>Workspace</p>
            <h1 style={styles.pageTitle}>{pageTitle}</h1>
          </div>

          <button type="button" style={styles.logoutButton} onClick={handleLogout}>
            <Logout fontSize="small" />
            <span>Logout</span>
          </button>
        </header>

        <main style={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

const styles = {
  shell: {
    minHeight: "100vh",
    display: "grid",
    gridTemplateColumns: "280px minmax(0, 1fr)",
    background: "#f6f7fb",
    color: "#111827",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  sidebar: {
    minHeight: "100vh",
    padding: "24px 18px",
    background: "#0b1020",
    color: "#f9fafb",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "8px 8px 28px",
  },
  brandMark: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #38bdf8, #8b5cf6)",
    display: "grid",
    placeItems: "center",
    color: "#ffffff",
  },
  brandName: {
    margin: 0,
    fontSize: "18px",
    fontWeight: 800,
    color: "#ffffff",
  },
  brandSubtext: {
    fontSize: "12px",
    color: "#9ca3af",
  },
  nav: {
    display: "grid",
    gap: "8px",
  },
  navLink: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 14px",
    borderRadius: "8px",
    color: "#cbd5e1",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: 650,
  },
  navLinkActive: {
    background: "rgba(56, 189, 248, 0.14)",
    color: "#ffffff",
    boxShadow: "inset 0 0 0 1px rgba(56, 189, 248, 0.22)",
  },
  sidebarFooter: {
    marginTop: "auto",
  },
  aiHint: {
    display: "flex",
    gap: "10px",
    padding: "14px",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.06)",
    color: "#cbd5e1",
    fontSize: "13px",
    lineHeight: 1.45,
  },
  mainArea: {
    minWidth: 0,
  },
  topbar: {
    minHeight: "86px",
    padding: "18px 32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: "1px solid #e5e7eb",
    background: "rgba(255, 255, 255, 0.9)",
    backdropFilter: "blur(14px)",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  eyebrow: {
    margin: 0,
    color: "#64748b",
    fontSize: "12px",
    fontWeight: 750,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },
  pageTitle: {
    margin: "4px 0 0",
    color: "#111827",
    fontSize: "24px",
    fontWeight: 800,
    letterSpacing: 0,
  },
  logoutButton: {
    height: "40px",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    border: "1px solid #e5e7eb",
    background: "#ffffff",
    color: "#334155",
    borderRadius: "8px",
    padding: "0 14px",
    fontSize: "14px",
    fontWeight: 700,
    cursor: "pointer",
  },
  content: {
    maxWidth: "1180px",
    margin: "0 auto",
    padding: "32px",
    boxSizing: "border-box",
  },
};

export default DashboardLayout;