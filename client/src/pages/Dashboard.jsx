import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";
import { Pie, Bar } from "react-chartjs-2";
import toast, { Toaster } from "react-hot-toast";
import {
  Chart as ChartJS, ArcElement, BarElement,
  CategoryScale, LinearScale, Tooltip, Legend,
} from "chart.js";

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

/* ─────────────────────────────────────────
   DESIGN TOKENS  (change one place = changes everywhere)
───────────────────────────────────────── */
const T = {
  bg:         "#0a0f1e",
  surface:    "#111827",
  surfaceHi:  "#1a2235",
  border:     "rgba(255,255,255,0.07)",
  borderHi:   "rgba(255,255,255,0.14)",
  accent:     "#6366f1",
  accentGlow: "rgba(99,102,241,0.25)",
  accentSoft: "rgba(99,102,241,0.12)",
  green:      "#10b981",
  greenSoft:  "rgba(16,185,129,0.12)",
  amber:      "#f59e0b",
  amberSoft:  "rgba(245,158,11,0.12)",
  red:        "#ef4444",
  redSoft:    "rgba(239,68,68,0.12)",
  blue:       "#3b82f6",
  blueSoft:   "rgba(59,130,246,0.12)",
  textPrimary:"#f1f5f9",
  textMuted:  "#64748b",
  textSub:    "#94a3b8",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${T.bg}; font-family: 'DM Sans', sans-serif; color: ${T.textPrimary}; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 4px; }
  input, select, button { font-family: 'DM Sans', sans-serif; }
  input::placeholder { color: ${T.textMuted}; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes pulse {
    0%,100% { opacity: 1; }
    50%      { opacity: 0.5; }
  }
  .fade-up { animation: fadeUp 0.4s ease both; }
  .fade-up-1 { animation: fadeUp 0.4s 0.05s ease both; }
  .fade-up-2 { animation: fadeUp 0.4s 0.10s ease both; }
  .fade-up-3 { animation: fadeUp 0.4s 0.15s ease both; }
  .fade-up-4 { animation: fadeUp 0.4s 0.20s ease both; }

  .nav-item { transition: all 0.18s ease; }
  .nav-item:hover { background: ${T.surfaceHi} !important; color: ${T.textPrimary} !important; }

  .stat-card { transition: transform 0.2s ease, box-shadow 0.2s ease; }
  .stat-card:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(0,0,0,0.4) !important; }

  .quick-card { transition: all 0.2s ease; }
  .quick-card:hover { transform: translateY(-3px); border-color: ${T.accent} !important; box-shadow: 0 0 0 1px ${T.accent}, 0 12px 40px rgba(99,102,241,0.15) !important; }

  .task-card { transition: border-color 0.15s ease; }
  .task-card:hover { border-color: ${T.borderHi} !important; }

  .btn-primary { transition: all 0.18s ease; }
  .btn-primary:hover { filter: brightness(1.12); transform: translateY(-1px); }

  .btn-danger { transition: all 0.18s ease; }
  .btn-danger:hover { background: ${T.red} !important; color: #fff !important; }

  .sidebar-profile:hover { background: ${T.surfaceHi} !important; }

  .input-field:focus { border-color: ${T.accent} !important; box-shadow: 0 0 0 3px ${T.accentGlow} !important; }

  .del-btn:hover { background: ${T.red} !important; color: #fff !important; }
`;

/* ─────────────────────────────────────────
   SHARED FIELD STYLES
───────────────────────────────────────── */
const fieldInput = {
  width: "100%", padding: "10px 14px",
  background: T.bg, border: `1.5px solid ${T.border}`,
  borderRadius: "10px", fontSize: "14px",
  color: T.textPrimary, outline: "none",
  boxSizing: "border-box", transition: "border-color 0.2s, box-shadow 0.2s",
};
const fieldLabel = {
  fontSize: "11px", fontWeight: 600, color: T.textMuted,
  display: "block", marginBottom: "6px",
  textTransform: "uppercase", letterSpacing: "0.08em",
};
const card = {
  background: T.surface, borderRadius: "16px",
  border: `1px solid ${T.border}`,
  boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
};

const priorityColor = { low: T.green,  medium: T.amber, high: T.red };
const priorityBg    = { low: T.greenSoft, medium: T.amberSoft, high: T.redSoft };
const statusMap = {
  pending:       { bg: T.amberSoft, color: T.amber,  label: "Pending" },
  "in-progress": { bg: T.blueSoft,  color: T.blue,   label: "In Progress" },
  completed:     { bg: T.greenSoft, color: T.green,  label: "Completed" },
};

const allNavItems = [
  { icon: "▣",  label: "Dashboard" },
  { icon: "✦",  label: "Tasks" },
  { icon: "◈",  label: "Analytics" },
  { icon: "◉",  label: "Users", adminOnly: true },
  { icon: "◎",  label: "Settings" },
];

/* ═════════════════════════════════════════
   MAIN COMPONENT
═════════════════════════════════════════ */
const Dashboard = () => {
  const navigate = useNavigate();

  const [tasks, setTasks]             = useState([]);
  const [users, setUsers]             = useState([]);
  const [activities, setActivities]   = useState([]);
  const [role, setRole]               = useState("");
  const [userName, setUserName]       = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen]     = useState(false);
  const [activePage, setActivePage]   = useState("Dashboard");

  // form states
  const [title, setTitle]             = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo]   = useState("");
  const [priority, setPriority]       = useState("medium");
  const [dueDate, setDueDate]         = useState("");

  // task states
  const [filter, setFilter]           = useState("all");
  const [search, setSearch]           = useState("");
  const [userSearch, setUserSearch]   = useState("");
  const [loading, setLoading]         = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle]     = useState("");
  const [editDesc, setEditDesc]       = useState("");
  const tasksPerPage = 5;

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/"); return; }
    const decoded = JSON.parse(atob(token.split(".")[1]));
    setRole(decoded.role);
    setUserName(decoded.name || decoded.username || decoded.email?.split("@")[0] || "User");
    fetchTasks();
    fetchActivities();
    if (decoded.role === "admin") fetchUsers();
  }, []);

  // Close notification dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest("#notif-dropdown")) setNotifOpen(false);
    };
    if (notifOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [notifOpen]);

  const fetchTasks = async () => {
    try { const r = await API.get("/tasks"); setTasks(r.data.data); setLoading(false); }
    catch (e) { console.log(e); }
  };
  const fetchUsers = async () => {
    try { const r = await API.get("/tasks/users"); setUsers(r.data.data); }
    catch (e) { console.log(e); }
  };
  const fetchActivities = async () => {
    try { const r = await API.get("/activities?limit=30"); setActivities(r.data.data); }
    catch (e) { console.log(e); }
  };

  // Logout: revoke refresh token on server, clear local storage, redirect
  const handleLogout = async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    try {
      if (refreshToken) {
        await API.post("/auth/logout", { refreshToken });
      }
    } catch (e) {
      // ignore - we still want to log out locally
      console.log("Logout API failed, logging out locally anyway");
    }
    localStorage.clear();
    navigate("/");
  };
  const handleCreateTask = async () => {
    if (!title || !description) { toast.error("Title and description required"); return; }
    if (!assignedTo) { toast.error("Please select a user"); return; }
    const toastId = toast.loading("Creating task...");
    try {
      await API.post("/tasks", { title, description, assignedTo, priority, dueDate });
      setTitle(""); setDescription(""); setAssignedTo(""); setPriority("medium"); setDueDate("");
      fetchTasks();
      fetchActivities();
      toast.success("Task created! ✅", { id: toastId });
    } catch (e) { toast.error("Failed to create task", { id: toastId }); console.log(e); }
  };
  const handleDelete = async (id) => {
    toast((t) => (
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={{ fontWeight: 600 }}>Delete this task?</div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={async () => {
            toast.dismiss(t.id);
            const toastId = toast.loading("Deleting...");
            try { await API.delete(`/tasks/${id}`); fetchTasks(); fetchActivities(); toast.success("Task deleted", { id: toastId }); }
            catch (e) { toast.error("Failed to delete", { id: toastId }); }
          }} style={{ padding: "5px 14px", background: "#ef4444", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: 600, fontSize: "13px" }}>
            Delete
          </button>
          <button onClick={() => toast.dismiss(t.id)} style={{ padding: "5px 14px", background: "#1e293b", color: "#94a3b8", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }}>
            Cancel
          </button>
        </div>
      </div>
    ), { duration: 5000, style: { background: "#111827", color: "#f1f5f9", border: "1px solid rgba(255,255,255,0.08)" } });
  };
  const handleStatus = async (id, status) => {
    const toastId = toast.loading("Updating...");
    try { await API.put(`/tasks/${id}`, { status }); fetchTasks(); fetchActivities(); toast.success(`Marked as ${status}! ✓`, { id: toastId }); }
    catch (e) { toast.error("Update failed", { id: toastId }); console.log(e); }
  };
  const startEdit = (t) => { setEditingTask(t._id); setEditTitle(t.title); setEditDesc(t.description); };
  const saveEdit = async () => {
    const toastId = toast.loading("Saving changes...");
    try { await API.put(`/tasks/${editingTask}`, { title: editTitle, description: editDesc }); setEditingTask(null); fetchTasks(); fetchActivities(); toast.success("Task updated! ✏", { id: toastId }); }
    catch (e) { toast.error("Failed to save", { id: toastId }); console.log(e); }
  };

  /* stats */
  const total     = tasks.length;
  const pending   = tasks.filter(t => t.status === "pending").length;
  const completed = tasks.filter(t => t.status === "completed").length;
  const inProg    = tasks.filter(t => t.status === "in-progress").length;
  const overdue   = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "completed").length;

  /* chart */
  const pieData = {
    labels: ["Low","Medium","High"],
    datasets: [{ data: [tasks.filter(t=>t.priority==="low").length, tasks.filter(t=>t.priority==="medium").length, tasks.filter(t=>t.priority==="high").length], backgroundColor: [T.green, T.amber, T.red], borderWidth: 0 }],
  };
  const barData = {
    labels: ["Pending","In Progress","Completed"],
    datasets: [{ data: [pending, inProg, completed], backgroundColor: [T.amber, T.blue, T.green], borderRadius: 8, borderWidth: 0 }],
  };
  const chartOpts = {
    plugins: { legend: { labels: { color: T.textMuted, font: { family: "DM Sans" } } } },
  };
  const barOpts = {
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true, grid: { color: T.border }, ticks: { color: T.textMuted } },
      x: { grid: { display: false }, ticks: { color: T.textMuted } },
    },
  };

  /* filter + pagination */
  const filtered = tasks
    .filter(t => filter === "all" ? true : t.status === filter)
    .filter(t => t.title.toLowerCase().includes(search.toLowerCase()));
  const paginated = filtered.slice((currentPage-1)*tasksPerPage, currentPage*tasksPerPage);
  const totalPages = Math.ceil(filtered.length / tasksPerPage);

  const statCards = [
    { label: "Total Tasks",  value: total,     color: T.accent, bg: T.accentSoft, icon: "▣" },
    { label: "Pending",      value: pending,   color: T.amber,  bg: T.amberSoft,  icon: "◷" },
    { label: "In Progress",  value: inProg,    color: T.blue,   bg: T.blueSoft,   icon: "↻" },
    { label: "Completed",    value: completed, color: T.green,  bg: T.greenSoft,  icon: "✓" },
  ];

  /* ── reusable pieces ── */
  /* ── inline JSX (NOT arrow-function components — avoids focus loss on re-render) ── */

  const taskCardsJSX = (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      {paginated.map((task, idx) => (
        <div key={task._id} className="task-card fade-up" style={{ ...card, padding: "18px 20px", borderLeft: `3px solid ${priorityColor[task.priority] || T.border}`, animationDelay: `${idx * 0.04}s` }}>
          {editingTask === task._id ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <input value={editTitle} onChange={e => setEditTitle(e.target.value)} className="input-field" style={fieldInput} placeholder="Task title" />
              <input value={editDesc}  onChange={e => setEditDesc(e.target.value)}  className="input-field" style={fieldInput} placeholder="Description" />
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={saveEdit} className="btn-primary" style={{ padding: "7px 18px", background: T.accent, color: "#fff", border: "none", borderRadius: "8px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>Save</button>
                <button onClick={() => setEditingTask(null)} style={{ padding: "7px 18px", background: T.surfaceHi, color: T.textSub, border: "none", borderRadius: "8px", fontSize: "13px", cursor: "pointer" }}>Cancel</button>
              </div>
            </div>
          ) : (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" }}>
                <div style={{ fontWeight: 600, fontSize: "14.5px", color: T.textPrimary }}>{task.title}</div>
                <div style={{ display: "flex", gap: "6px", flexShrink: 0, marginLeft: "12px" }}>
                  <span style={{ fontSize: "11px", fontWeight: 600, padding: "3px 10px", borderRadius: "20px", background: priorityBg[task.priority], color: priorityColor[task.priority], textTransform: "capitalize" }}>{task.priority}</span>
                  <span style={{ fontSize: "11px", fontWeight: 600, padding: "3px 10px", borderRadius: "20px", background: statusMap[task.status]?.bg, color: statusMap[task.status]?.color }}>{statusMap[task.status]?.label}</span>
                </div>
              </div>
              <div style={{ fontSize: "13px", color: T.textMuted, marginBottom: "10px", lineHeight: 1.5 }}>{task.description}</div>
              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", fontSize: "12px", color: T.textMuted, marginBottom: "12px" }}>
                {task.assignedTo?.name && <span>👤 <span style={{ color: T.textSub }}>{task.assignedTo.name}</span></span>}
                {task.createdBy?.name  && <span>✍ <span style={{ color: T.textSub }}>{task.createdBy.name}</span></span>}
                {task.dueDate          && <span>📅 <span style={{ color: T.textSub }}>{new Date(task.dueDate).toLocaleDateString()}</span></span>}
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {role === "admin" && task.status !== "completed" && (
                  <button onClick={() => startEdit(task)} style={{ padding: "5px 14px", borderRadius: "7px", border: `1px solid ${T.border}`, background: "transparent", color: T.textSub, fontSize: "12px", fontWeight: 500, cursor: "pointer", transition: "all 0.15s" }}
                    onMouseEnter={e => { e.target.style.background = T.surfaceHi; e.target.style.color = T.textPrimary; }}
                    onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.color = T.textSub; }}>
                    ✏ Edit
                  </button>
                )}
                {task.status === "pending" && (
                  <button onClick={() => handleStatus(task._id, "in-progress")} style={{ padding: "5px 14px", borderRadius: "7px", border: `1px solid ${T.blueSoft}`, background: T.blueSoft, color: T.blue, fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>▶ Start</button>
                )}
                {task.status === "in-progress" && (
                  <button onClick={() => handleStatus(task._id, "completed")} style={{ padding: "5px 14px", borderRadius: "7px", border: `1px solid ${T.greenSoft}`, background: T.greenSoft, color: T.green, fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>✓ Complete</button>
                )}
                {role === "admin" && (
                  <button onClick={() => handleDelete(task._id)} className="del-btn" style={{ padding: "5px 14px", borderRadius: "7px", border: `1px solid ${T.redSoft}`, background: T.redSoft, color: T.red, fontSize: "12px", fontWeight: 600, cursor: "pointer", transition: "all 0.15s" }}>🗑</button>
                )}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );

  const createFormJSX = role === "admin" ? (
    <div style={{ ...card, padding: "22px 24px", marginBottom: "20px" }}>
      <div style={{ fontSize: "13px", fontWeight: 700, color: T.textPrimary, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
        <span style={{ color: T.accent }}>+</span> New Task
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <div><label style={fieldLabel}>Title</label><input className="input-field" style={fieldInput} placeholder="Task title" value={title} onChange={e => setTitle(e.target.value)} /></div>
        <div><label style={fieldLabel}>Description</label><input className="input-field" style={fieldInput} placeholder="Brief description" value={description} onChange={e => setDescription(e.target.value)} /></div>
        <div>
          <label style={fieldLabel}>Priority</label>
          <select className="input-field" style={fieldInput} value={priority} onChange={e => setPriority(e.target.value)}>
            <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select>
        </div>
        <div><label style={fieldLabel}>Due Date</label><input className="input-field" style={{ ...fieldInput, colorScheme: "dark" }} type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} /></div>
        <div style={{ gridColumn: "1/-1" }}>
          <label style={fieldLabel}>Assign To</label>
          <select className="input-field" style={fieldInput} value={assignedTo} onChange={e => setAssignedTo(e.target.value)}>
            <option value="">Select user…</option>
            {users.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
          </select>
        </div>
      </div>
      <button onClick={handleCreateTask} className="btn-primary" style={{ marginTop: "16px", padding: "10px 24px", background: T.accent, color: "#fff", border: "none", borderRadius: "10px", fontSize: "13.5px", fontWeight: 600, cursor: "pointer" }}>
        Create Task
      </button>
    </div>
  ) : null;

  const filterBarJSX = (
    <div style={{ display: "flex", gap: "6px", marginBottom: "16px", flexWrap: "wrap", alignItems: "center" }}>
      {["all","pending","in-progress","completed"].map(f => (
        <button key={f} onClick={() => { setFilter(f); setCurrentPage(1); }}
          style={{ padding: "6px 16px", borderRadius: "20px", border: `1.5px solid ${filter===f ? T.accent : T.border}`, background: filter===f ? T.accentSoft : "transparent", color: filter===f ? T.accent : T.textMuted, fontSize: "12.5px", fontWeight: 600, cursor: "pointer", transition: "all 0.15s" }}>
          {f==="all"?"All":f==="in-progress"?"In Progress":f.charAt(0).toUpperCase()+f.slice(1)}
        </button>
      ))}
      <span style={{ marginLeft: "auto", fontSize: "12px", color: T.textMuted, fontFamily: "'JetBrains Mono', monospace" }}>{filtered.length} tasks</span>
    </div>
  );

  const paginationJSX = totalPages > 1 ? (
    <div style={{ display: "flex", gap: "6px", justifyContent: "center", marginTop: "20px" }}>
      {[...Array(totalPages)].map((_,i) => (
        <button key={i} onClick={() => setCurrentPage(i+1)}
          style={{ width: "34px", height: "34px", borderRadius: "9px", border: `1.5px solid ${currentPage===i+1 ? T.accent : T.border}`, background: currentPage===i+1 ? T.accentSoft : "transparent", color: currentPage===i+1 ? T.accent : T.textMuted, fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>
          {i+1}
        </button>
      ))}
    </div>
  ) : null;

  /* ══════════════════════════════════════
     PAGE RENDERS
  ══════════════════════════════════════ */
  const renderPage = () => {

    /* ── DASHBOARD HOME ── */
    if (activePage === "Dashboard") return (
      <div>
        {/* Hero banner */}
        <div className="fade-up" style={{ borderRadius: "20px", padding: "32px 36px", marginBottom: "24px", background: `linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e3a5f 100%)`, border: `1px solid rgba(99,102,241,0.3)`, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: "-40px", right: "-40px", width: "200px", height: "200px", borderRadius: "50%", background: "rgba(99,102,241,0.1)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: "-20px", right: "120px", width: "120px", height: "120px", borderRadius: "50%", background: "rgba(99,102,241,0.07)", pointerEvents: "none" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative" }}>
            <div>
              <div style={{ fontSize: "12px", color: "rgba(165,180,252,0.8)", fontWeight: 500, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "8px" }}>
                {new Date().toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"long", year:"numeric" })}
              </div>
              <div style={{ fontSize: "26px", fontWeight: 700, color: "#fff", marginBottom: "8px" }}>
                Welcome back, {userName} 👋
              </div>
              <div style={{ fontSize: "14px", color: "rgba(165,180,252,0.75)" }}>
                Signed in as <span style={{ color: "#a5b4fc", fontWeight: 600, textTransform: "capitalize" }}>{role}</span> — {overdue > 0 ? <span style={{ color: "#fca5a5" }}>{overdue} task{overdue>1?"s":""} overdue</span> : <span style={{ color: "#6ee7b7" }}>All tasks on track ✓</span>}
              </div>
            </div>
            <div style={{ textAlign: "center", background: "rgba(255,255,255,0.06)", borderRadius: "16px", padding: "16px 24px", border: "1px solid rgba(255,255,255,0.1)" }}>
              <div style={{ fontSize: "42px", fontWeight: 800, color: "#fff", fontFamily: "'JetBrains Mono', monospace", lineHeight: 1 }}>{total}</div>
              <div style={{ fontSize: "11px", color: "rgba(165,180,252,0.7)", marginTop: "4px", textTransform: "uppercase", letterSpacing: "0.1em" }}>Total Tasks</div>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "14px", marginBottom: "24px" }}>
          {statCards.map(({ label, value, color, bg, icon }, i) => (
            <div key={label} className={`stat-card fade-up-${i+1}`} style={{ ...card, padding: "20px 22px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
                <div style={{ fontSize: "12px", fontWeight: 600, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.07em" }}>{label}</div>
                <div style={{ width: "34px", height: "34px", borderRadius: "10px", background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", color: color }}>{icon}</div>
              </div>
              <div style={{ fontSize: "32px", fontWeight: 700, color: color, fontFamily: "'JetBrains Mono', monospace" }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Quick nav cards */}
        <div style={{ marginBottom: "24px" }}>
          <div style={{ fontSize: "11px", fontWeight: 600, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "12px" }}>Quick Access</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "12px" }}>
            {[
              { page:"Tasks",     icon:"✦", title:"Tasks",     desc:"Manage & update all tasks",          color: T.accent,  bg: T.accentSoft },
              { page:"Analytics", icon:"◈", title:"Analytics", desc:"Charts & task breakdowns",            color: "#8b5cf6", bg: "rgba(139,92,246,0.12)" },
              { page:"Users",     icon:"◉", title:"Users",     desc:"View registered team members",        color: T.blue,    bg: T.blueSoft, adminOnly: true },
              { page:"Settings",  icon:"◎", title:"Settings",  desc:"Account info & user management",      color: T.green,   bg: T.greenSoft },
            ].filter(item => !item.adminOnly || role === "admin").map(({ page, icon, title, desc, color, bg }) => (
              <div key={page} onClick={() => setActivePage(page)} className="quick-card"
                style={{ ...card, padding: "18px 20px", cursor: "pointer" }}>
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", color: color, marginBottom: "12px" }}>{icon}</div>
                <div style={{ fontWeight: 700, fontSize: "14px", color: T.textPrimary, marginBottom: "4px" }}>{title}</div>
                <div style={{ fontSize: "12px", color: T.textMuted, lineHeight: 1.5, marginBottom: "12px" }}>{desc}</div>
                <div style={{ fontSize: "12px", fontWeight: 600, color: color }}>Open {title} →</div>
              </div>
            ))}
          </div>
        </div>

        {/* Charts */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: "16px" }}>
          <div style={{ ...card, padding: "22px" }}>
            <div style={{ fontSize: "13px", fontWeight: 600, color: T.textPrimary, marginBottom: "18px" }}>Priority Split</div>
            <div style={{ maxWidth: "200px", margin: "0 auto" }}>
              <Pie data={pieData} options={chartOpts} />
            </div>
          </div>
          <div style={{ ...card, padding: "22px" }}>
            <div style={{ fontSize: "13px", fontWeight: 600, color: T.textPrimary, marginBottom: "18px" }}>Status Overview</div>
            <Bar data={barData} options={barOpts} />
          </div>
        </div>
      </div>
    );

    /* ── TASKS ── */
    if (activePage === "Tasks") return (
      <div>
        <div className="fade-up" style={{ marginBottom: "22px" }}>
          <div style={{ fontSize: "20px", fontWeight: 700, color: T.textPrimary }}>Tasks</div>
          <div style={{ fontSize: "13px", color: T.textMuted, marginTop: "3px" }}>Manage and update your tasks</div>
        </div>
        {createFormJSX}
        {filterBarJSX}
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px", color: T.textMuted }}>
            <div style={{ fontSize: "28px", marginBottom: "10px", animation: "pulse 1.5s infinite" }}>⟳</div>
            Loading tasks…
          </div>
        ) : paginated.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px", color: T.textMuted }}>
            <div style={{ fontSize: "36px", marginBottom: "10px" }}>📭</div>
            No tasks found
          </div>
        ) : taskCardsJSX}
        {paginationJSX}
      </div>
    );

    /* ── ANALYTICS ── */
    if (activePage === "Analytics") return (
      <div>
        <div className="fade-up" style={{ marginBottom: "22px" }}>
          <div style={{ fontSize: "20px", fontWeight: 700, color: T.textPrimary }}>Analytics</div>
          <div style={{ fontSize: "13px", color: T.textMuted, marginTop: "3px" }}>Visual breakdown of all tasks</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "14px", marginBottom: "22px" }}>
          {statCards.map(({ label, value, color, bg, icon }) => (
            <div key={label} className="stat-card" style={{ ...card, padding: "20px 22px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <div style={{ fontSize: "11px", fontWeight: 600, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.07em" }}>{label}</div>
                <div style={{ width: "32px", height: "32px", borderRadius: "9px", background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", color }}>{icon}</div>
              </div>
              <div style={{ fontSize: "30px", fontWeight: 700, color, fontFamily: "'JetBrains Mono', monospace" }}>{value}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: "16px" }}>
          <div style={{ ...card, padding: "24px" }}>
            <div style={{ fontSize: "13px", fontWeight: 600, color: T.textPrimary, marginBottom: "18px" }}>Tasks by Priority</div>
            <Pie data={pieData} options={chartOpts} />
          </div>
          <div style={{ ...card, padding: "24px" }}>
            <div style={{ fontSize: "13px", fontWeight: 600, color: T.textPrimary, marginBottom: "18px" }}>Tasks by Status</div>
            <Bar data={barData} options={barOpts} />
          </div>
        </div>
        {overdue > 0 && (
          <div style={{ marginTop: "16px", padding: "14px 20px", background: T.redSoft, border: `1px solid rgba(239,68,68,0.25)`, borderRadius: "12px", color: T.red, fontSize: "13.5px", fontWeight: 500 }}>
            ⚠ <strong>{overdue} task{overdue>1?"s":""}</strong> overdue — <span onClick={() => setActivePage("Tasks")} style={{ cursor: "pointer", textDecoration: "underline" }}>review now</span>
          </div>
        )}
      </div>
    );

    /* ── USERS ── */
    if (activePage === "Users") return (
      <div>
        <div className="fade-up" style={{ marginBottom: "22px" }}>
          <div style={{ fontSize: "20px", fontWeight: 700, color: T.textPrimary }}>Users</div>
          <div style={{ fontSize: "13px", color: T.textMuted, marginTop: "3px" }}>{users.length} registered member{users.length !== 1 ? "s" : ""}</div>
        </div>
        {users.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px", color: T.textMuted }}>No users found</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))", gap: "14px" }}>
            {users.filter(u => u.name?.toLowerCase().includes(userSearch.toLowerCase())).map((user, i) => {
              const userTasks = tasks.filter(t => t.assignedTo?._id === user._id || t.assignedTo === user._id);
              const done      = userTasks.filter(t => t.status === "completed").length;
              const pend      = userTasks.filter(t => t.status === "pending").length;
              const initials  = user.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0,2);
              const avatarColors = [T.accent, "#8b5cf6", T.blue, T.green, T.amber];
              const pct = userTasks.length > 0 ? Math.round((done / userTasks.length) * 100) : 0;
              return (
                <div key={user._id} className="stat-card" style={{ ...card, padding: "20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                    <div style={{ width: "46px", height: "46px", borderRadius: "50%", background: avatarColors[i % avatarColors.length], display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", fontWeight: 700, color: "#fff", flexShrink: 0, boxShadow: `0 0 0 3px ${T.surface}, 0 0 0 4px ${avatarColors[i % avatarColors.length]}40` }}>
                      {initials || "?"}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: "14px", color: T.textPrimary }}>{user.name}</div>
                      <div style={{ fontSize: "11px", color: T.textMuted, textTransform: "capitalize", marginTop: "2px" }}>{user.role}</div>
                    </div>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "13px", color: T.green, fontWeight: 600 }}>{pct}%</div>
                  </div>
                  {/* progress bar */}
                  <div style={{ height: "4px", background: T.border, borderRadius: "4px", marginBottom: "14px", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${T.accent}, ${T.green})`, borderRadius: "4px", transition: "width 0.6s ease" }} />
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {[
                      { label: "Total", val: userTasks.length, color: T.textSub,  bg: T.surfaceHi },
                      { label: "Done",  val: done,             color: T.green,    bg: T.greenSoft },
                      { label: "Pending", val: pend,           color: T.amber,    bg: T.amberSoft },
                    ].map(({ label, val, color, bg }) => (
                      <div key={label} style={{ flex: 1, background: bg, borderRadius: "9px", padding: "10px", textAlign: "center" }}>
                        <div style={{ fontSize: "18px", fontWeight: 700, color, fontFamily: "'JetBrains Mono', monospace" }}>{val}</div>
                        <div style={{ fontSize: "10px", color: T.textMuted, marginTop: "2px" }}>{label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );

    /* ── SETTINGS ── */
    if (activePage === "Settings") return (
      <div>
        <div className="fade-up" style={{ marginBottom: "22px" }}>
          <div style={{ fontSize: "20px", fontWeight: 700, color: T.textPrimary }}>Settings</div>
          <div style={{ fontSize: "13px", color: T.textMuted, marginTop: "3px" }}>Account info{role === "admin" ? " & user management" : ""}</div>
        </div>

        <div style={{ ...card, padding: "24px 28px", maxWidth: "520px", marginBottom: "20px" }}>
          <div style={{ fontSize: "13px", fontWeight: 700, color: T.textPrimary, marginBottom: "18px" }}>Account Info</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px" }}>
            {[
              { label: "Name", value: userName },
              { label: "Role", value: role },
              { label: "Tasks Visible", value: total },
            ].map(({ label, value }) => (
              <div key={label}>
                <label style={fieldLabel}>{label}</label>
                <div style={{ padding: "10px 14px", background: T.bg, border: `1.5px solid ${T.border}`, borderRadius: "10px", fontSize: "14px", color: T.textSub, textTransform: label === "Role" ? "capitalize" : "none" }}>{value}</div>
              </div>
            ))}
          </div>
          <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: "18px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: T.red, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "12px" }}>Danger Zone</div>
            <button onClick={handleLogout} className="btn-danger"
              style={{ padding: "9px 22px", background: T.redSoft, color: T.red, border: `1px solid rgba(239,68,68,0.25)`, borderRadius: "9px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>
              🚪 Sign Out
            </button>
          </div>
        </div>

        {role === "admin" && (
          <div style={{ ...card, padding: "24px 28px" }}>
            <div style={{ fontSize: "13px", fontWeight: 700, color: T.textPrimary, marginBottom: "4px" }}>User Management</div>
            <div style={{ fontSize: "13px", color: T.textMuted, marginBottom: "18px" }}>Promote users to admin, demote admins back to user, or remove them from the team</div>
            {users.length === 0 ? (
              <div style={{ textAlign: "center", padding: "30px", color: T.textMuted }}>No users found</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {users.map((u, i) => {
                  const colors   = [T.accent, "#8b5cf6", T.blue, T.green, T.amber];
                  const initials = u.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0,2);
                  const currentUserId = JSON.parse(localStorage.getItem("user") || "{}")?.id;
                  const isSelf = currentUserId && String(u._id) === String(currentUserId);
                  return (
                    <div key={u._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 16px", background: T.bg, borderRadius: "12px", border: `1px solid ${T.border}` }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{ width: "38px", height: "38px", borderRadius: "50%", background: colors[i % colors.length], display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: 700, color: "#fff" }}>
                          {initials || "?"}
                        </div>
                        <div>
                          <div style={{ fontSize: "14px", fontWeight: 600, color: T.textPrimary, display: "flex", alignItems: "center", gap: "8px" }}>
                            {u.name}
                            {isSelf && <span style={{ fontSize: "10px", fontWeight: 600, padding: "2px 7px", borderRadius: "6px", background: T.accentSoft, color: T.accent }}>YOU</span>}
                          </div>
                          <div style={{ fontSize: "12px", marginTop: "2px" }}>
                            <span style={{ fontWeight: 600, padding: "2px 8px", borderRadius: "6px", background: u.role === "admin" ? T.accentSoft : T.surfaceHi, color: u.role === "admin" ? T.accent : T.textSub, textTransform: "capitalize" }}>
                              {u.role === "admin" ? "🛡 Admin" : "👤 User"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        {/* Promote / Demote button — not allowed on self */}
                        {!isSelf && (
                          <button
                            onClick={() => {
                              const newRole = u.role === "admin" ? "user" : "admin";
                              const actionLabel = newRole === "admin" ? "Promote to Admin" : "Demote to User";
                              toast((t) => (
                                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                  <div style={{ fontWeight: 600 }}>{actionLabel}?</div>
                                  <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                                    Change <strong>{u.name}</strong>'s role from <strong>{u.role}</strong> to <strong>{newRole}</strong>.
                                  </div>
                                  <div style={{ display: "flex", gap: "8px" }}>
                                    <button onClick={async () => {
                                      toast.dismiss(t.id);
                                      const toastId = toast.loading("Updating role...");
                                      try {
                                        await API.put(`/tasks/users/${u._id}/role`, { role: newRole });
                                        fetchUsers();
                                        fetchActivities();
                                        toast.success(`${u.name} is now ${newRole}`, { id: toastId });
                                      } catch (e) {
                                        toast.error(e.response?.data?.message || "Role update failed", { id: toastId });
                                        console.log(e);
                                      }
                                    }} style={{ padding: "5px 14px", background: T.accent, color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: 600, fontSize: "13px" }}>
                                      Confirm
                                    </button>
                                    <button onClick={() => toast.dismiss(t.id)} style={{ padding: "5px 14px", background: "#1e293b", color: "#94a3b8", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }}>
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ), { duration: 6000, style: { background: "#111827", color: "#f1f5f9", border: "1px solid rgba(255,255,255,0.08)" } });
                            }}
                            style={{
                              padding: "6px 14px",
                              borderRadius: "8px",
                              border: `1px solid ${u.role === "admin" ? "rgba(245,158,11,0.3)" : "rgba(99,102,241,0.3)"}`,
                              background: u.role === "admin" ? T.amberSoft : T.accentSoft,
                              color: u.role === "admin" ? T.amber : T.accent,
                              fontSize: "12px",
                              fontWeight: 600,
                              cursor: "pointer",
                              transition: "all 0.15s"
                            }}>
                            {u.role === "admin" ? "⬇ Demote" : "⬆ Promote"}
                          </button>
                        )}
                        {/* Remove button — not allowed on self */}
                        {!isSelf && (
                          <button className="del-btn"
                            onClick={() => {
                              toast((t) => (
                                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                  <div style={{ fontWeight: 600 }}>Remove "{u.name}"?</div>
                                  <div style={{ fontSize: "12px", color: "#94a3b8" }}>This action cannot be undone.</div>
                                  <div style={{ display: "flex", gap: "8px" }}>
                                    <button onClick={async () => {
                                      toast.dismiss(t.id);
                                      const toastId = toast.loading("Removing user...");
                                      try { await API.delete(`/auth/users/${u._id}`); fetchUsers(); fetchActivities(); toast.success(`${u.name} removed`, { id: toastId }); }
                                      catch (e) { toast.error("Delete failed", { id: toastId }); console.log(e); }
                                    }} style={{ padding: "5px 14px", background: "#ef4444", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: 600, fontSize: "13px" }}>
                                      Remove
                                    </button>
                                    <button onClick={() => toast.dismiss(t.id)} style={{ padding: "5px 14px", background: "#1e293b", color: "#94a3b8", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }}>
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ), { duration: 5000, style: { background: "#111827", color: "#f1f5f9", border: "1px solid rgba(255,255,255,0.08)" } });
                            }}
                            style={{ padding: "6px 14px", borderRadius: "8px", border: `1px solid rgba(239,68,68,0.25)`, background: T.redSoft, color: T.red, fontSize: "12px", fontWeight: 600, cursor: "pointer", transition: "all 0.15s" }}>
                            🗑 Remove
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── Activity Timeline ── */}
        <div style={{ ...card, padding: "24px 28px", marginTop: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
            <div>
              <div style={{ fontSize: "13px", fontWeight: 700, color: T.textPrimary, marginBottom: "4px" }}>
                {role === "admin" ? "Activity Timeline" : "My Activity"}
              </div>
              <div style={{ fontSize: "13px", color: T.textMuted }}>
                {role === "admin" ? "Recent actions across the workspace" : "Your recent actions"}
              </div>
            </div>
            <button
              onClick={fetchActivities}
              style={{ padding: "6px 14px", borderRadius: "8px", border: `1px solid ${T.border}`, background: T.bg, color: T.textSub, fontSize: "12px", fontWeight: 600, cursor: "pointer", transition: "all 0.15s" }}
              onMouseEnter={e => { e.target.style.borderColor = T.accent; e.target.style.color = T.accent; }}
              onMouseLeave={e => { e.target.style.borderColor = T.border; e.target.style.color = T.textSub; }}>
              ↻ Refresh
            </button>
          </div>

          {activities.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: T.textMuted, fontSize: "13px" }}>
              No activity yet
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "450px", overflowY: "auto", paddingRight: "4px" }}>
              {activities.map((a) => {
                // Icon + color mapping for each action type
                const iconMap = {
                  "user.register":      { icon: "👤", color: T.blue,   bg: T.blueSoft },
                  "user.login":         { icon: "🔓", color: T.green,  bg: T.greenSoft },
                  "user.logout":        { icon: "🔒", color: T.textMuted, bg: T.surfaceHi },
                  "user.role_changed":  { icon: "🛡", color: T.accent, bg: T.accentSoft },
                  "user.deleted":       { icon: "🗑", color: T.red,    bg: T.redSoft },
                  "task.created":       { icon: "✦", color: T.accent, bg: T.accentSoft },
                  "task.updated":       { icon: "✏", color: T.amber,  bg: T.amberSoft },
                  "task.status_changed":{ icon: "◐", color: T.blue,   bg: T.blueSoft },
                  "task.deleted":       { icon: "🗑", color: T.red,    bg: T.redSoft },
                };
                const style = iconMap[a.action] || { icon: "•", color: T.textMuted, bg: T.surfaceHi };

                // Relative time
                const diff = Date.now() - new Date(a.createdAt).getTime();
                const mins = Math.floor(diff / 60000);
                const hours = Math.floor(diff / 3600000);
                const days = Math.floor(diff / 86400000);
                const timeAgo =
                  mins < 1 ? "just now" :
                  mins < 60 ? `${mins}m ago` :
                  hours < 24 ? `${hours}h ago` :
                  days < 7 ? `${days}d ago` :
                  new Date(a.createdAt).toLocaleDateString();

                return (
                  <div key={a._id} style={{ display: "flex", alignItems: "flex-start", gap: "12px", padding: "12px 14px", background: T.bg, borderRadius: "10px", border: `1px solid ${T.border}` }}>
                    <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: style.bg, color: style.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", flexShrink: 0 }}>
                      {style.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "13px", color: T.textPrimary, lineHeight: "1.5" }}>{a.message}</div>
                      <div style={{ fontSize: "11px", color: T.textMuted, marginTop: "3px", display: "flex", alignItems: "center", gap: "8px" }}>
                        <span>{timeAgo}</span>
                        {a.actorRole === "admin" && <span style={{ fontSize: "9px", padding: "1px 6px", borderRadius: "4px", background: T.accentSoft, color: T.accent, fontWeight: 600 }}>ADMIN</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  /* ══════════════════════════════════════
     MAIN SHELL
  ══════════════════════════════════════ */
  return (
    <>
      <style>{css}</style>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: "#1e293b", color: "#f1f5f9", border: "1px solid rgba(255,255,255,0.08)", fontFamily: "DM Sans, sans-serif", fontSize: "14px" },
          success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
          error:   { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
          loading: { iconTheme: { primary: "#6366f1", secondary: "#fff" } },
        }}
      />
      <div style={{ display: "flex", minHeight: "100vh", background: T.bg }}>

        {/* ── SIDEBAR ── */}
        <aside style={{ width: "220px", flexShrink: 0, background: T.surface, display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh", borderRight: `1px solid ${T.border}` }}>

          {/* Logo */}
          <div style={{ padding: "22px 20px 18px", borderBottom: `1px solid ${T.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "34px", height: "34px", borderRadius: "10px", background: `linear-gradient(135deg, ${T.accent}, #818cf8)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", boxShadow: `0 4px 14px ${T.accentGlow}` }}>✦</div>
              <div>
                <div style={{ fontSize: "15px", fontWeight: 700, color: T.textPrimary, letterSpacing: "-0.02em" }}>TaskFlow</div>
                <div style={{ fontSize: "10px", color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.1em" }}>Workspace</div>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ padding: "14px 10px", flex: 1 }}>
            <div style={{ fontSize: "10px", fontWeight: 600, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.12em", padding: "0 10px", marginBottom: "8px" }}>Menu</div>
            {allNavItems.filter(item => !item.adminOnly || role === "admin").map(({ icon, label }) => {
              const active = activePage === label;
              return (
                <div key={label} className="nav-item" onClick={() => setActivePage(label)}
                  style={{ display: "flex", alignItems: "center", gap: "10px", padding: "9px 12px", borderRadius: "10px", marginBottom: "2px", cursor: "pointer", background: active ? T.accentSoft : "transparent", color: active ? T.accent : T.textMuted, fontWeight: active ? 600 : 400, fontSize: "13.5px" }}>
                  <span style={{ fontSize: "14px" }}>{icon}</span>
                  {label}
                  {active && <div style={{ marginLeft: "auto", width: "5px", height: "5px", borderRadius: "50%", background: T.accent }} />}
                </div>
              );
            })}
          </nav>

          {/* Profile */}
          <div style={{ padding: "12px", borderTop: `1px solid ${T.border}`, position: "relative" }}>
            {profileOpen && (
              <div style={{ position: "absolute", bottom: "76px", left: "10px", right: "10px", background: T.surfaceHi, borderRadius: "14px", padding: "16px", border: `1px solid ${T.borderHi}`, zIndex: 20, boxShadow: "0 -8px 32px rgba(0,0,0,0.5)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
                  <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: `linear-gradient(135deg, ${T.accent}, #818cf8)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", fontWeight: 700, color: "#fff" }}>
                    {userName?.charAt(0)?.toUpperCase() || "?"}
                  </div>
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: 700, color: T.textPrimary }}>{userName}</div>
                    <div style={{ fontSize: "11px", color: T.textMuted, textTransform: "capitalize" }}>{role}</div>
                  </div>
                </div>
                <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: "12px", display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
                  {[
                    { k: "Role",      v: role,      color: T.accent },
                    { k: "Tasks",     v: total,     color: T.textPrimary },
                    { k: "Completed", v: completed, color: T.green },
                  ].map(({ k, v, color }) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
                      <span style={{ color: T.textMuted }}>{k}</span>
                      <span style={{ color, fontWeight: 600, textTransform: "capitalize", fontFamily: typeof v === "number" ? "'JetBrains Mono', monospace" : "inherit" }}>{v}</span>
                    </div>
                  ))}
                </div>
                <button onClick={handleLogout}
                  style={{ width: "100%", padding: "8px", background: T.redSoft, color: T.red, border: `1px solid rgba(239,68,68,0.2)`, borderRadius: "8px", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>
                  🚪 Sign Out
                </button>
              </div>
            )}
            <div onClick={() => setProfileOpen(!profileOpen)} className="sidebar-profile"
              style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", padding: "10px", borderRadius: "12px", background: profileOpen ? T.surfaceHi : "transparent", transition: "background 0.15s" }}>
              <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: `linear-gradient(135deg, ${T.accent}, #818cf8)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                {userName?.charAt(0)?.toUpperCase() || "?"}
              </div>
              <div style={{ flex: 1, overflow: "hidden" }}>
                <div style={{ fontSize: "13px", fontWeight: 600, color: T.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{userName}</div>
                <div style={{ fontSize: "11px", color: T.textMuted, textTransform: "capitalize" }}>({role})</div>
              </div>
              <div style={{ fontSize: "10px", color: T.textMuted }}>{profileOpen ? "▲" : "▼"}</div>
            </div>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "auto" }}>

          {/* Topbar */}
          <header style={{ background: `${T.surface}cc`, backdropFilter: "blur(12px)", borderBottom: `1px solid ${T.border}`, padding: "0 28px", height: "60px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 10 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: "16px", color: T.textPrimary }}>{activePage}</div>
              <div style={{ fontSize: "11px", color: T.textMuted, marginTop: "1px" }}>
                {new Date().toLocaleDateString("en-IN", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              {/* Tasks page — task search */}
              {activePage === "Tasks" && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", background: T.bg, border: `1.5px solid ${T.border}`, borderRadius: "10px", padding: "7px 14px" }}>
                  <span style={{ color: T.textMuted, fontSize: "14px" }}>⌕</span>
                  <input placeholder="Search tasks…" value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                    style={{ border: "none", background: "transparent", outline: "none", fontSize: "13px", width: "160px", color: T.textPrimary }} />
                </div>
              )}
              {/* Users page — user search (admin only) */}
              {activePage === "Users" && role === "admin" && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", background: T.bg, border: `1.5px solid ${T.border}`, borderRadius: "10px", padding: "7px 14px" }}>
                  <span style={{ color: T.textMuted, fontSize: "14px" }}>⌕</span>
                  <input placeholder="Search users…" value={userSearch} onChange={e => setUserSearch(e.target.value)}
                    style={{ border: "none", background: "transparent", outline: "none", fontSize: "13px", width: "160px", color: T.textPrimary }} />
                </div>
              )}
              {overdue > 0 && (
                <div id="notif-dropdown" style={{ position: "relative" }}>
                  {/* Bell Button */}
                  <div onClick={() => setNotifOpen(!notifOpen)}
                    style={{ width: "36px", height: "36px", borderRadius: "10px", background: notifOpen ? T.red : T.redSoft, border: `1px solid rgba(239,68,68,0.25)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", cursor: "pointer", transition: "all 0.15s", position: "relative" }}>
                    🔔
                    <span style={{ position: "absolute", top: "-4px", right: "-4px", background: T.red, color: "#fff", fontSize: "9px", fontWeight: 700, borderRadius: "50%", width: "16px", height: "16px", display: "flex", alignItems: "center", justifyContent: "center" }}>{overdue}</span>
                  </div>

                  {/* Notification Dropdown */}
                  {notifOpen && (
                    <div style={{ position: "absolute", top: "44px", right: 0, width: "320px", background: T.surface, border: `1px solid ${T.borderHi}`, borderRadius: "14px", boxShadow: "0 16px 48px rgba(0,0,0,0.5)", zIndex: 50, overflow: "hidden" }}>

                      {/* Header */}
                      <div style={{ padding: "14px 16px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ fontSize: "13px", fontWeight: 700, color: T.textPrimary }}>Notifications</div>
                        <div style={{ fontSize: "11px", fontWeight: 600, padding: "2px 10px", borderRadius: "20px", background: T.redSoft, color: T.red }}>{overdue} overdue</div>
                      </div>

                      {/* Task List */}
                      <div style={{ maxHeight: "300px", overflowY: "auto" }}>
                        {tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "completed").map((task, i) => {
                          const daysOverdue = Math.floor((new Date() - new Date(task.dueDate)) / (1000 * 60 * 60 * 24));
                          return (
                            <div key={task._id}
                              onClick={() => { setActivePage("Tasks"); setNotifOpen(false); }}
                              style={{ padding: "12px 16px", borderBottom: `1px solid ${T.border}`, cursor: "pointer", transition: "background 0.15s" }}
                              onMouseEnter={e => e.currentTarget.style.background = T.surfaceHi}
                              onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "4px" }}>
                                <div style={{ fontSize: "13px", fontWeight: 600, color: T.textPrimary, flex: 1, marginRight: "8px" }}>{task.title}</div>
                                <span style={{ fontSize: "10px", fontWeight: 600, padding: "2px 8px", borderRadius: "20px", background: priorityBg[task.priority], color: priorityColor[task.priority], textTransform: "capitalize", flexShrink: 0 }}>{task.priority}</span>
                              </div>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <div style={{ fontSize: "11px", color: T.textMuted }}>
                                  {task.assignedTo?.name && <span>👤 {task.assignedTo.name}</span>}
                                </div>
                                <div style={{ fontSize: "11px", color: T.red, fontWeight: 600 }}>
                                  {daysOverdue === 0 ? "Due today" : `${daysOverdue}d overdue`}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Footer */}
                      <div onClick={() => { setActivePage("Tasks"); setNotifOpen(false); }}
                        style={{ padding: "11px 16px", textAlign: "center", fontSize: "12px", fontWeight: 600, color: T.accent, cursor: "pointer", borderTop: `1px solid ${T.border}`, transition: "background 0.15s" }}
                        onMouseEnter={e => e.currentTarget.style.background = T.surfaceHi}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                        View all tasks →
                      </div>
                    </div>
                  )}
                </div>
              )}
              <button onClick={handleLogout}
                style={{ padding: "8px 18px", borderRadius: "10px", border: `1px solid rgba(239,68,68,0.25)`, background: T.redSoft, color: T.red, fontWeight: 600, fontSize: "13px", cursor: "pointer", transition: "all 0.15s" }}
                onMouseEnter={e => { e.target.style.background = T.red; e.target.style.color = "#fff"; }}
                onMouseLeave={e => { e.target.style.background = T.redSoft; e.target.style.color = T.red; }}>
                Sign Out
              </button>
            </div>
          </header>

          {/* Content */}
          <div style={{ padding: "24px 28px", flex: 1 }}>
            {renderPage()}
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;