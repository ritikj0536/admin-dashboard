import React from "react";
import { useNavigate } from "react-router-dom";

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
    50%      { transform: translateY(-12px); }
  }
  @keyframes glitch {
    0%   { text-shadow: 2px 0 #6366f1, -2px 0 #ef4444; }
    25%  { text-shadow: -2px 0 #6366f1, 2px 0 #ef4444; }
    50%  { text-shadow: 2px 0 #ef4444, -2px 0 #6366f1; }
    75%  { text-shadow: -2px 0 #ef4444, 2px 0 #6366f1; }
    100% { text-shadow: 2px 0 #6366f1, -2px 0 #ef4444; }
  }

  .fade-up  { animation: fadeUp 0.5s ease both; }
  .float    { animation: float 4s ease-in-out infinite; }
  .glitch   { animation: glitch 2s ease-in-out infinite; }

  .btn-home {
    padding: 12px 32px;
    background: linear-gradient(135deg, #6366f1, #818cf8);
    color: #fff; border: none; border-radius: 12px;
    font-size: 15px; font-weight: 600; cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    transition: all 0.2s ease;
    box-shadow: 0 4px 20px rgba(99,102,241,0.35);
  }
  .btn-home:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 28px rgba(99,102,241,0.5);
    filter: brightness(1.1);
  }
  .btn-back {
    padding: 12px 32px;
    background: transparent;
    color: #64748b; border: 1.5px solid rgba(255,255,255,0.08);
    border-radius: 12px; font-size: 15px; font-weight: 600;
    cursor: pointer; font-family: 'DM Sans', sans-serif;
    transition: all 0.2s ease;
  }
  .btn-back:hover {
    border-color: rgba(255,255,255,0.2);
    color: #f1f5f9;
    background: rgba(255,255,255,0.04);
  }
`;

const NotFound = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  return (
    <>
      <style>{css}</style>
      <div style={{ minHeight: "100vh", background: "#0a0f1e", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", position: "relative", overflow: "hidden" }}>

        {/* Background blobs */}
        <div style={{ position: "absolute", top: "15%", left: "10%", width: "300px", height: "300px", borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.10) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "15%", right: "10%", width: "250px", height: "250px", borderRadius: "50%", background: "radial-gradient(circle, rgba(239,68,68,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />

        {/* Grid */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)", backgroundSize: "40px 40px", pointerEvents: "none" }} />

        <div className="fade-up" style={{ textAlign: "center", position: "relative", zIndex: 1 }}>

          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "48px" }}>
            <div style={{ width: "34px", height: "34px", borderRadius: "10px", background: "linear-gradient(135deg, #6366f1, #818cf8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", boxShadow: "0 4px 14px rgba(99,102,241,0.4)" }}>✦</div>
            <div style={{ fontSize: "16px", fontWeight: 700, color: "#f1f5f9" }}>TaskFlow</div>
          </div>

          {/* 404 number */}
          <div className="float">
            <div className="glitch" style={{ fontSize: "120px", fontWeight: 800, color: "#f1f5f9", fontFamily: "'JetBrains Mono', monospace", lineHeight: 1, marginBottom: "8px" }}>
              404
            </div>
          </div>

          {/* Divider line */}
          <div style={{ width: "60px", height: "3px", background: "linear-gradient(90deg, #6366f1, #818cf8)", borderRadius: "3px", margin: "24px auto" }} />

          <div style={{ marginBottom: "12px", fontSize: "22px", fontWeight: 700, color: "#f1f5f9" }}>
            Page not found
          </div>
          <div style={{ fontSize: "14px", color: "#64748b", marginBottom: "40px", maxWidth: "340px", lineHeight: 1.7 }}>
            The page you're looking for doesn't exist or has been moved. Let's get you back on track.
          </div>

          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn-home" onClick={() => navigate(token ? "/dashboard" : "/")}>
              {token ? "⊞ Go to Dashboard" : "⌂ Go to Login"}
            </button>
            <button className="btn-back" onClick={() => navigate(-1)}>
              ← Go Back
            </button>
          </div>

          {/* Bottom hint */}
          <div style={{ marginTop: "48px", fontSize: "12px", color: "#334155", fontFamily: "'JetBrains Mono', monospace" }}>
            error_code: 404 | page_not_found
          </div>
        </div>
      </div>
    </>
  );
};

export default NotFound;
