import React, { useState } from "react";
import API from "../utils/api";
import { useNavigate, Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0a0f1e; font-family: 'DM Sans', sans-serif; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes float {
    0%,100% { transform: translateY(0px); }
    50%      { transform: translateY(-10px); }
  }

  .card { animation: fadeUp 0.5s ease both; }
  .float-1 { animation: float 6s ease-in-out infinite; }
  .float-2 { animation: float 8s ease-in-out 1s infinite; }
  .float-3 { animation: float 7s ease-in-out 2s infinite; }

  .input-field {
    width: 100%; padding: 11px 14px;
    background: #0a0f1e;
    border: 1.5px solid rgba(255,255,255,0.08);
    border-radius: 10px; font-size: 14px;
    color: #f1f5f9; outline: none;
    box-sizing: border-box;
    font-family: 'DM Sans', sans-serif;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .input-field::placeholder { color: #475569; }
  .input-field:focus {
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99,102,241,0.2);
  }

  .btn-submit {
    width: 100%; padding: 12px;
    background: linear-gradient(135deg, #6366f1, #818cf8);
    color: #fff; border: none; border-radius: 10px;
    font-size: 15px; font-weight: 600; cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    transition: all 0.2s ease;
    box-shadow: 0 4px 20px rgba(99,102,241,0.35);
  }
  .btn-submit:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 28px rgba(99,102,241,0.45);
    filter: brightness(1.08);
  }
  .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

  .link { color: #818cf8; font-weight: 600; text-decoration: none; transition: color 0.15s; }
  .link:hover { color: #a5b4fc; }

  .role-option {
    flex: 1; padding: 10px 8px; border-radius: 10px;
    border: 1.5px solid rgba(255,255,255,0.08);
    background: #0a0f1e; color: #64748b;
    font-size: 13px; font-weight: 600;
    cursor: pointer; text-align: center;
    transition: all 0.18s ease;
    font-family: 'DM Sans', sans-serif;
  }
  .role-option:hover { border-color: rgba(99,102,241,0.4); color: #818cf8; }
  .role-option.active {
    border-color: #6366f1;
    background: rgba(99,102,241,0.12);
    color: #818cf8;
    box-shadow: 0 0 0 1px rgba(99,102,241,0.3);
  }
`;

const Register = () => {
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole]         = useState("user");
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) { toast.error("Please fill in all fields"); return; }
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    setLoading(true);
    const toastId = toast.loading("Creating your account...");
    try {
      await API.post("/auth/register", { name, email, password, role });
      toast.success("Account created! Please sign in. 🎉", { id: toastId });
      setTimeout(() => navigate("/"), 1000);
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const lbl = {
    display: "block", fontSize: "11px", fontWeight: 600,
    color: "#64748b", marginBottom: "7px",
    textTransform: "uppercase", letterSpacing: "0.08em",
  };

  return (
    <>
      <style>{css}</style>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: "#1e293b", color: "#f1f5f9", border: "1px solid rgba(255,255,255,0.08)", fontFamily: "DM Sans, sans-serif", fontSize: "14px" },
          success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
          error:   { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
        }}
      />
      <div style={{ minHeight: "100vh", background: "#0a0f1e", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", position: "relative", overflow: "hidden" }}>

        <div className="float-1" style={{ position: "absolute", top: "10%", right: "8%", width: "300px", height: "300px", borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div className="float-2" style={{ position: "absolute", bottom: "10%", left: "8%", width: "260px", height: "260px", borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.10) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div className="float-3" style={{ position: "absolute", top: "40%", left: "45%", width: "350px", height: "350px", borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)", transform: "translate(-50%,-50%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)", backgroundSize: "40px 40px", pointerEvents: "none" }} />

        <div className="card" style={{ width: "100%", maxWidth: "420px", background: "#111827", borderRadius: "20px", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 24px 80px rgba(0,0,0,0.6)", padding: "40px 36px", position: "relative", zIndex: 1 }}>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "32px" }}>
            <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "linear-gradient(135deg, #6366f1, #818cf8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", boxShadow: "0 4px 14px rgba(99,102,241,0.4)" }}>✦</div>
            <div>
              <div style={{ fontSize: "16px", fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.02em" }}>TaskFlow</div>
              <div style={{ fontSize: "10px", color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em" }}>Workspace</div>
            </div>
          </div>

          <div style={{ marginBottom: "28px" }}>
            <h2 style={{ fontSize: "24px", fontWeight: 700, color: "#f1f5f9", marginBottom: "6px", letterSpacing: "-0.02em" }}>Create account</h2>
            <p style={{ fontSize: "14px", color: "#64748b" }}>Join your team's workspace</p>
          </div>

          <form onSubmit={handleRegister} autoComplete="off">
            <div style={{ marginBottom: "14px" }}>
              <label style={lbl}>Full Name</label>
              <input className="input-field" type="text" placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div style={{ marginBottom: "14px" }}>
              <label style={lbl}>Email</label>
              <input className="input-field" type="email" placeholder="you@email.com" autoComplete="new-email" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div style={{ marginBottom: "14px" }}>
              <label style={lbl}>Password</label>
              <input className="input-field" type="password" placeholder="Min. 6 characters" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <div style={{ marginBottom: "26px" }}>
              <label style={lbl}>Role</label>
              <div style={{ display: "flex", gap: "10px" }}>
                {["user", "admin"].map(r => (
                  <button key={r} type="button"
                    className={`role-option${role === r ? " active" : ""}`}
                    onClick={() => setRole(r)}>
                    {r === "user" ? "👤 User" : "🛡 Admin"}
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? "Creating account…" : "Create Account →"}
            </button>
          </form>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "22px 0" }}>
            <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.06)" }} />
            <span style={{ fontSize: "12px", color: "#334155" }}>or</span>
            <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.06)" }} />
          </div>

          <p style={{ textAlign: "center", fontSize: "13.5px", color: "#475569" }}>
            Already have an account?{" "}
            <Link to="/" className="link">Sign in</Link>
          </p>
        </div>
      </div>
    </>
  );
};

export default Register;
