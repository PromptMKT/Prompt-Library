import { useState, useEffect, useRef } from "react";

const ICONS = {
  dashboard: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
  ),
  users: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  ),
  content: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
  ),
  analytics: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
  ),
  issues: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
  ),
  settings: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
  ),
  notifications: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
  ),
  security: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
  ),
  logs: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
  ),
  roles: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
  ),
  support: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
  ),
  payments: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
  ),
  sun: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
  ),
  moon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
  ),
  chevron: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
  ),
  search: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
  ),
  arrowUp: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
  ),
  arrowDown: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
  ),
  check: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
  ),
  x: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
  ),
  menu: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
  ),
};

// ── Sparkline mini chart ──
const Sparkline = ({ data, color }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 120, h = 36;
  const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(" ");
  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ── Mini bar chart ──
const MiniBar = ({ data, color }) => {
  const max = Math.max(...data);
  const w = 140, h = 50, barW = w / data.length - 3;
  return (
    <svg width={w} height={h}>
      {data.map((v, i) => (
        <rect key={i} x={i * (barW + 3)} y={h - (v / max) * h} width={barW} height={(v / max) * h} rx="2" fill={color} opacity={0.7 + (i / data.length) * 0.3} />
      ))}
    </svg>
  );
};

// ── Donut chart ──
const Donut = ({ segments, size = 80 }) => {
  const total = segments.reduce((a, s) => a + s.value, 0);
  let cum = 0;
  const r = 30, cx = size / 2, cy = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {segments.map((s, i) => {
        const start = (cum / total) * 2 * Math.PI - Math.PI / 2;
        cum += s.value;
        const end = (cum / total) * 2 * Math.PI - Math.PI / 2;
        const large = s.value / total > 0.5 ? 1 : 0;
        const d = `M ${cx + r * Math.cos(start)} ${cy + r * Math.sin(start)} A ${r} ${r} 0 ${large} 1 ${cx + r * Math.cos(end)} ${cy + r * Math.sin(end)}`;
        return <path key={i} d={d} fill="none" stroke={s.color} strokeWidth="10" strokeLinecap="round" />;
      })}
    </svg>
  );
};

// ── Sidebar navigation items ──
const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "users", label: "User Management", icon: "users" },
  { id: "roles", label: "Roles & Permissions", icon: "roles" },
  { id: "content", label: "Content Management", icon: "content" },
  { id: "analytics", label: "Analytics & Reports", icon: "analytics" },
  { id: "issues", label: "Issue Tracker", icon: "issues" },
  { id: "logs", label: "Activity Logs", icon: "logs" },
  { id: "support", label: "Support & Tickets", icon: "support" },
  { id: "payments", label: "Billing & Payments", icon: "payments" },
  { id: "notifications", label: "Notifications", icon: "notifications" },
  { id: "security", label: "Security", icon: "security" },
  { id: "settings", label: "App Settings", icon: "settings" },
];

// ── Data ──
const MOCK_USERS = [
  { id: 1, name: "Aarav Mehta", email: "aarav@app.com", role: "Admin", status: "Active", joined: "2025-01-12", lastLogin: "2h ago", sessions: 42 },
  { id: 2, name: "Priya Sharma", email: "priya@app.com", role: "Editor", status: "Active", joined: "2025-02-03", lastLogin: "5h ago", sessions: 31 },
  { id: 3, name: "Ravi Kumar", email: "ravi@app.com", role: "Viewer", status: "Suspended", joined: "2025-03-18", lastLogin: "3d ago", sessions: 7 },
  { id: 4, name: "Sneha Patel", email: "sneha@app.com", role: "Moderator", status: "Active", joined: "2025-04-01", lastLogin: "12m ago", sessions: 89 },
  { id: 5, name: "Kiran Desai", email: "kiran@app.com", role: "Viewer", status: "Active", joined: "2025-05-20", lastLogin: "1d ago", sessions: 14 },
  { id: 6, name: "Ananya Gupta", email: "ananya@app.com", role: "Editor", status: "Inactive", joined: "2024-11-30", lastLogin: "30d ago", sessions: 3 },
];

const MOCK_ISSUES = [
  { id: "ISS-401", title: "Login page 500 error on Safari", priority: "Critical", status: "Open", reporter: "Aarav M.", assigned: "Dev Team", created: "2h ago" },
  { id: "ISS-400", title: "Image upload fails above 5MB", priority: "High", status: "In Progress", reporter: "Priya S.", assigned: "Backend", created: "5h ago" },
  { id: "ISS-399", title: "Dashboard chart not rendering on mobile", priority: "Medium", status: "Open", reporter: "Sneha P.", assigned: "Frontend", created: "1d ago" },
  { id: "ISS-398", title: "Email notifications delayed by 30min", priority: "High", status: "Resolved", reporter: "Kiran D.", assigned: "Infra", created: "2d ago" },
  { id: "ISS-397", title: "Search returns stale results after edit", priority: "Medium", status: "In Progress", reporter: "Ravi K.", assigned: "Backend", created: "3d ago" },
  { id: "ISS-396", title: "Dark mode toggle flickers on load", priority: "Low", status: "Open", reporter: "Ananya G.", assigned: "Frontend", created: "4d ago" },
];

const MOCK_LOGS = [
  { time: "10:42 AM", user: "Aarav Mehta", action: "Updated user role", detail: "Ravi Kumar → Moderator", type: "user" },
  { time: "10:38 AM", user: "System", action: "Auto-backup completed", detail: "DB snapshot #2847", type: "system" },
  { time: "10:15 AM", user: "Priya Sharma", action: "Published article", detail: '"Getting Started Guide v2"', type: "content" },
  { time: "09:50 AM", user: "Sneha Patel", action: "Resolved ticket", detail: "TKT-1482 closed", type: "support" },
  { time: "09:32 AM", user: "System", action: "Failed login attempt", detail: "IP: 192.168.1.45 (3 attempts)", type: "security" },
  { time: "09:10 AM", user: "Kiran Desai", action: "Exported report", detail: "Monthly analytics CSV", type: "analytics" },
  { time: "08:55 AM", user: "Aarav Mehta", action: "Changed app settings", detail: "Max upload size → 10MB", type: "settings" },
  { time: "08:30 AM", user: "System", action: "Scheduled maintenance", detail: "Window: 2 AM - 4 AM IST", type: "system" },
];

const MOCK_TICKETS = [
  { id: "TKT-1501", subject: "Can't reset my password", user: "john@user.com", priority: "High", status: "Open", created: "30m ago" },
  { id: "TKT-1500", subject: "Feature request: Dark mode", user: "sara@user.com", priority: "Low", status: "Open", created: "2h ago" },
  { id: "TKT-1499", subject: "Billing charge incorrect", user: "mike@user.com", priority: "Critical", status: "Escalated", created: "4h ago" },
  { id: "TKT-1498", subject: "App crashes on Android 14", user: "lisa@user.com", priority: "High", status: "In Progress", created: "1d ago" },
  { id: "TKT-1497", subject: "How to export my data?", user: "tom@user.com", priority: "Medium", status: "Resolved", created: "2d ago" },
];

// ── Theme toggle ──
const ThemeToggle = ({ dark, toggle }) => (
  <button onClick={toggle} style={{
    background: dark ? "rgba(139,92,246,0.2)" : "rgba(139,92,246,0.1)",
    border: "1.5px solid",
    borderColor: dark ? "rgba(139,92,246,0.4)" : "rgba(139,92,246,0.25)",
    borderRadius: 12, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center",
    cursor: "pointer", color: dark ? "#c4b5fd" : "#7c3aed", transition: "all 0.25s"
  }}>
    {dark ? ICONS.sun : ICONS.moon}
  </button>
);

// ── Badge ──
const Badge = ({ children, variant = "default", dark }) => {
  const colors = {
    Active: { bg: dark ? "rgba(34,197,94,0.15)" : "rgba(34,197,94,0.1)", color: dark ? "#4ade80" : "#16a34a" },
    Suspended: { bg: dark ? "rgba(239,68,68,0.15)" : "rgba(239,68,68,0.1)", color: dark ? "#f87171" : "#dc2626" },
    Inactive: { bg: dark ? "rgba(156,163,175,0.15)" : "rgba(156,163,175,0.1)", color: dark ? "#9ca3af" : "#6b7280" },
    Critical: { bg: dark ? "rgba(239,68,68,0.15)" : "rgba(239,68,68,0.1)", color: dark ? "#f87171" : "#dc2626" },
    High: { bg: dark ? "rgba(249,115,22,0.15)" : "rgba(249,115,22,0.1)", color: dark ? "#fb923c" : "#ea580c" },
    Medium: { bg: dark ? "rgba(234,179,8,0.15)" : "rgba(234,179,8,0.1)", color: dark ? "#facc15" : "#ca8a04" },
    Low: { bg: dark ? "rgba(34,197,94,0.15)" : "rgba(34,197,94,0.1)", color: dark ? "#4ade80" : "#16a34a" },
    Open: { bg: dark ? "rgba(59,130,246,0.15)" : "rgba(59,130,246,0.1)", color: dark ? "#60a5fa" : "#2563eb" },
    "In Progress": { bg: dark ? "rgba(249,115,22,0.15)" : "rgba(249,115,22,0.1)", color: dark ? "#fb923c" : "#ea580c" },
    Resolved: { bg: dark ? "rgba(34,197,94,0.15)" : "rgba(34,197,94,0.1)", color: dark ? "#4ade80" : "#16a34a" },
    Escalated: { bg: dark ? "rgba(239,68,68,0.15)" : "rgba(239,68,68,0.1)", color: dark ? "#f87171" : "#dc2626" },
    default: { bg: dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)", color: dark ? "#c4b5fd" : "#7c3aed" },
  };
  const c = colors[children] || colors[variant] || colors.default;
  return (
    <span style={{ display: "inline-block", padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, background: c.bg, color: c.color, letterSpacing: 0.3 }}>
      {children}
    </span>
  );
};

// ── Stat Card ──
const StatCard = ({ label, value, change, changeDir, icon, chart, dark }) => (
  <div style={{
    background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)",
    border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`,
    borderRadius: 16, padding: "20px 22px", display: "flex", flexDirection: "column", gap: 10,
    backdropFilter: "blur(10px)", transition: "all 0.25s",
  }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div>
        <div style={{ fontSize: 12, color: dark ? "#a78bfa" : "#8b5cf6", fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
        <div style={{ fontSize: 28, fontWeight: 700, color: dark ? "#f5f3ff" : "#1e1b4b", letterSpacing: -0.5 }}>{value}</div>
      </div>
      <div style={{ color: dark ? "#7c3aed" : "#a78bfa", opacity: 0.6 }}>{ICONS[icon]}</div>
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
      {change && (
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600, color: changeDir === "up" ? "#22c55e" : "#ef4444" }}>
          {changeDir === "up" ? ICONS.arrowUp : ICONS.arrowDown} {change}
        </div>
      )}
      {chart}
    </div>
  </div>
);

// ══════════════════════════════════════
// SECTION PANELS
// ══════════════════════════════════════

const DashboardPanel = ({ dark }) => (
  <div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 28 }}>
      <StatCard dark={dark} label="Total Users" value="12,847" change="+12.3%" changeDir="up" icon="users" chart={<Sparkline data={[30,45,38,55,48,62,58,72,68,85]} color={dark ? "#a78bfa" : "#7c3aed"} />} />
      <StatCard dark={dark} label="Active Sessions" value="1,284" change="+5.7%" changeDir="up" icon="logs" chart={<Sparkline data={[80,72,90,85,95,88,92,100,96,105]} color={dark ? "#a78bfa" : "#7c3aed"} />} />
      <StatCard dark={dark} label="Open Issues" value="23" change="-8.0%" changeDir="down" icon="issues" chart={<Sparkline data={[35,32,28,30,25,27,24,23,22,23]} color={dark ? "#a78bfa" : "#7c3aed"} />} />
      <StatCard dark={dark} label="Revenue (MTD)" value="₹8.4L" change="+18.2%" changeDir="up" icon="payments" chart={<Sparkline data={[40,52,48,60,55,68,72,78,80,84]} color={dark ? "#a78bfa" : "#7c3aed"} />} />
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 28 }}>
      <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, padding: 22 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#e9d5ff" : "#4c1d95", marginBottom: 16 }}>User Growth (Last 7 Days)</div>
        <MiniBar data={[120, 185, 160, 210, 190, 245, 230]} color={dark ? "#8b5cf6" : "#7c3aed"} />
        <div style={{ display: "flex", gap: 16, marginTop: 12, fontSize: 11, color: dark ? "#a78bfa" : "#6d28d9" }}>
          <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
        </div>
      </div>
      <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, padding: 22 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#e9d5ff" : "#4c1d95", marginBottom: 16 }}>User Distribution</div>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Donut segments={[
            { value: 45, color: "#7c3aed" },
            { value: 30, color: "#a78bfa" },
            { value: 15, color: "#c4b5fd" },
            { value: 10, color: "#ddd6fe" },
          ]} />
          <div style={{ fontSize: 11, color: dark ? "#c4b5fd" : "#6d28d9", display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: "#7c3aed", display: "inline-block" }} /> Viewers (45%)</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: "#a78bfa", display: "inline-block" }} /> Editors (30%)</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: "#c4b5fd", display: "inline-block" }} /> Moderators (15%)</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ddd6fe", display: "inline-block" }} /> Admins (10%)</div>
          </div>
        </div>
      </div>
    </div>

    <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, padding: 22 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#e9d5ff" : "#4c1d95", marginBottom: 16 }}>Recent Activity</div>
      {MOCK_LOGS.slice(0, 5).map((log, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < 4 ? `1px solid ${dark ? "rgba(139,92,246,0.08)" : "rgba(139,92,246,0.06)"}` : "none" }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: log.type === "security" ? "#ef4444" : log.type === "system" ? "#a78bfa" : "#22c55e", flexShrink: 0 }} />
          <div style={{ fontSize: 11, color: dark ? "#a78bfa" : "#7c3aed", fontWeight: 600, width: 70, flexShrink: 0 }}>{log.time}</div>
          <div style={{ fontSize: 13, color: dark ? "#e9d5ff" : "#1e1b4b", fontWeight: 500 }}>{log.user}</div>
          <div style={{ fontSize: 12, color: dark ? "#c4b5fd" : "#6d28d9" }}>{log.action}</div>
          <div style={{ fontSize: 11, color: dark ? "#8b5cf6" : "#a78bfa", marginLeft: "auto" }}>{log.detail}</div>
        </div>
      ))}
    </div>
  </div>
);

const UsersPanel = ({ dark }) => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const filtered = MOCK_USERS.filter(u =>
    (filter === "All" || u.status === filter) &&
    (u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
  );
  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: dark ? "#8b5cf6" : "#a78bfa" }}>{ICONS.search}</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..." style={{
            width: "100%", padding: "10px 12px 10px 40px", borderRadius: 10, border: `1.5px solid ${dark ? "rgba(139,92,246,0.2)" : "rgba(139,92,246,0.15)"}`,
            background: dark ? "rgba(30,20,50,0.6)" : "rgba(255,255,255,0.8)", color: dark ? "#e9d5ff" : "#1e1b4b", fontSize: 13, outline: "none", boxSizing: "border-box"
          }} />
        </div>
        {["All", "Active", "Suspended", "Inactive"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600,
            background: filter === f ? (dark ? "#7c3aed" : "#7c3aed") : (dark ? "rgba(139,92,246,0.1)" : "rgba(139,92,246,0.06)"),
            color: filter === f ? "#fff" : (dark ? "#c4b5fd" : "#6d28d9"), transition: "all 0.2s"
          }}>{f}</button>
        ))}
        <button style={{ padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, background: "linear-gradient(135deg, #7c3aed, #a855f7)", color: "#fff" }}>+ Add User</button>
      </div>
      <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${dark ? "rgba(139,92,246,0.12)" : "rgba(139,92,246,0.08)"}` }}>
                {["Name", "Email", "Role", "Status", "Joined", "Last Login", "Sessions", "Actions"].map(h => (
                  <th key={h} style={{ padding: "14px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: dark ? "#a78bfa" : "#7c3aed", textTransform: "uppercase", letterSpacing: 0.8 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id} style={{ borderBottom: `1px solid ${dark ? "rgba(139,92,246,0.06)" : "rgba(139,92,246,0.04)"}`, transition: "background 0.15s" }}>
                  <td style={{ padding: "12px 16px", fontWeight: 600, color: dark ? "#f5f3ff" : "#1e1b4b" }}>{u.name}</td>
                  <td style={{ padding: "12px 16px", color: dark ? "#c4b5fd" : "#6d28d9" }}>{u.email}</td>
                  <td style={{ padding: "12px 16px" }}><Badge dark={dark}>{u.role}</Badge></td>
                  <td style={{ padding: "12px 16px" }}><Badge dark={dark}>{u.status}</Badge></td>
                  <td style={{ padding: "12px 16px", color: dark ? "#a78bfa" : "#7c3aed", fontSize: 12 }}>{u.joined}</td>
                  <td style={{ padding: "12px 16px", color: dark ? "#a78bfa" : "#7c3aed", fontSize: 12 }}>{u.lastLogin}</td>
                  <td style={{ padding: "12px 16px", color: dark ? "#c4b5fd" : "#4c1d95", fontWeight: 600 }}>{u.sessions}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button style={{ padding: "4px 10px", borderRadius: 6, border: `1px solid ${dark ? "rgba(139,92,246,0.25)" : "rgba(139,92,246,0.15)"}`, background: "transparent", color: dark ? "#c4b5fd" : "#7c3aed", fontSize: 11, cursor: "pointer", fontWeight: 600 }}>Edit</button>
                      <button style={{ padding: "4px 10px", borderRadius: 6, border: `1px solid ${dark ? "rgba(239,68,68,0.25)" : "rgba(239,68,68,0.15)"}`, background: "transparent", color: "#ef4444", fontSize: 11, cursor: "pointer", fontWeight: 600 }}>Ban</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const RolesPanel = ({ dark }) => {
  const roles = [
    { name: "Admin", users: 14, perms: ["All Permissions"], color: "#7c3aed" },
    { name: "Moderator", users: 28, perms: ["Manage Users", "Manage Content", "View Reports", "Resolve Tickets"], color: "#a855f7" },
    { name: "Editor", users: 56, perms: ["Create Content", "Edit Content", "Upload Media"], color: "#c084fc" },
    { name: "Viewer", users: 210, perms: ["View Content", "Submit Tickets"], color: "#ddd6fe" },
  ];
  const allPerms = ["Manage Users", "Manage Content", "View Reports", "Create Content", "Edit Content", "Delete Content", "Upload Media", "Manage Settings", "View Logs", "Resolve Tickets", "Manage Billing", "Export Data"];
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
        {roles.map(r => (
          <div key={r.name} style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 14, padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: dark ? "#f5f3ff" : "#1e1b4b" }}>{r.name}</span>
              <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 6, background: `${r.color}22`, color: r.color, fontWeight: 600 }}>{r.users} users</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
              {r.perms.map(p => (
                <span key={p} style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: dark ? "rgba(139,92,246,0.1)" : "rgba(139,92,246,0.06)", color: dark ? "#c4b5fd" : "#7c3aed", fontWeight: 500 }}>{p}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, padding: 22 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#e9d5ff" : "#4c1d95", marginBottom: 16 }}>Permission Matrix</div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr>
                <th style={{ padding: "10px 14px", textAlign: "left", color: dark ? "#a78bfa" : "#7c3aed", fontSize: 11, fontWeight: 700 }}>Permission</th>
                {roles.map(r => <th key={r.name} style={{ padding: "10px 14px", textAlign: "center", color: dark ? "#a78bfa" : "#7c3aed", fontSize: 11, fontWeight: 700 }}>{r.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {allPerms.map((p, i) => (
                <tr key={p} style={{ borderTop: `1px solid ${dark ? "rgba(139,92,246,0.06)" : "rgba(139,92,246,0.04)"}` }}>
                  <td style={{ padding: "10px 14px", color: dark ? "#e9d5ff" : "#1e1b4b", fontWeight: 500 }}>{p}</td>
                  {roles.map(r => {
                    const has = r.perms.includes("All Permissions") || r.perms.includes(p);
                    return (
                      <td key={r.name} style={{ padding: "10px 14px", textAlign: "center" }}>
                        <span style={{ color: has ? "#22c55e" : (dark ? "#4a3860" : "#e5e7eb") }}>{has ? ICONS.check : ICONS.x}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const ContentPanel = ({ dark }) => {
  const content = [
    { title: "Getting Started Guide", type: "Article", author: "Priya S.", status: "Published", views: 3420, updated: "2h ago" },
    { title: "API Documentation v3", type: "Docs", author: "Aarav M.", status: "Draft", views: 0, updated: "1d ago" },
    { title: "Release Notes - March", type: "Changelog", author: "Sneha P.", status: "Published", views: 1870, updated: "3d ago" },
    { title: "Onboarding Video Series", type: "Media", author: "Kiran D.", status: "Under Review", views: 520, updated: "5d ago" },
    { title: "Privacy Policy Update", type: "Legal", author: "Aarav M.", status: "Published", views: 8900, updated: "1w ago" },
    { title: "FAQ Redesign", type: "Article", author: "Ananya G.", status: "Draft", views: 0, updated: "2w ago" },
  ];
  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <button style={{ padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, background: "linear-gradient(135deg, #7c3aed, #a855f7)", color: "#fff" }}>+ New Content</button>
        <span style={{ fontSize: 12, color: dark ? "#a78bfa" : "#7c3aed" }}>6 items total &middot; 3 published &middot; 2 drafts &middot; 1 in review</span>
      </div>
      <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${dark ? "rgba(139,92,246,0.12)" : "rgba(139,92,246,0.08)"}` }}>
                {["Title", "Type", "Author", "Status", "Views", "Updated", "Actions"].map(h => (
                  <th key={h} style={{ padding: "14px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: dark ? "#a78bfa" : "#7c3aed", textTransform: "uppercase", letterSpacing: 0.8 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {content.map((c, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${dark ? "rgba(139,92,246,0.06)" : "rgba(139,92,246,0.04)"}` }}>
                  <td style={{ padding: "12px 16px", fontWeight: 600, color: dark ? "#f5f3ff" : "#1e1b4b" }}>{c.title}</td>
                  <td style={{ padding: "12px 16px" }}><Badge dark={dark}>{c.type}</Badge></td>
                  <td style={{ padding: "12px 16px", color: dark ? "#c4b5fd" : "#6d28d9" }}>{c.author}</td>
                  <td style={{ padding: "12px 16px" }}><Badge dark={dark}>{c.status}</Badge></td>
                  <td style={{ padding: "12px 16px", color: dark ? "#c4b5fd" : "#4c1d95", fontWeight: 600 }}>{c.views.toLocaleString()}</td>
                  <td style={{ padding: "12px 16px", color: dark ? "#a78bfa" : "#7c3aed", fontSize: 12 }}>{c.updated}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button style={{ padding: "4px 10px", borderRadius: 6, border: `1px solid ${dark ? "rgba(139,92,246,0.25)" : "rgba(139,92,246,0.15)"}`, background: "transparent", color: dark ? "#c4b5fd" : "#7c3aed", fontSize: 11, cursor: "pointer", fontWeight: 600 }}>Edit</button>
                      <button style={{ padding: "4px 10px", borderRadius: 6, border: `1px solid ${dark ? "rgba(239,68,68,0.25)" : "rgba(239,68,68,0.15)"}`, background: "transparent", color: "#ef4444", fontSize: 11, cursor: "pointer", fontWeight: 600 }}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const AnalyticsPanel = ({ dark }) => (
  <div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
      <StatCard dark={dark} label="Page Views" value="284K" change="+24.1%" changeDir="up" icon="analytics" chart={<Sparkline data={[150,180,170,200,220,210,240,260,270,284]} color="#7c3aed" />} />
      <StatCard dark={dark} label="Bounce Rate" value="32.4%" change="-3.2%" changeDir="down" icon="analytics" chart={<Sparkline data={[42,40,38,36,35,34,33,33,32,32]} color="#a855f7" />} />
      <StatCard dark={dark} label="Avg. Session" value="4m 28s" change="+12%" changeDir="up" icon="analytics" />
      <StatCard dark={dark} label="Conversion" value="6.8%" change="+1.4%" changeDir="up" icon="analytics" />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, padding: 22 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#e9d5ff" : "#4c1d95", marginBottom: 16 }}>Top Pages</div>
        {[{ page: "/dashboard", views: "42K" }, { page: "/settings", views: "28K" }, { page: "/profile", views: "21K" }, { page: "/help", views: "18K" }, { page: "/billing", views: "12K" }].map((p, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: i < 4 ? `1px solid ${dark ? "rgba(139,92,246,0.06)" : "rgba(139,92,246,0.04)"}` : "none" }}>
            <span style={{ fontSize: 13, color: dark ? "#e9d5ff" : "#1e1b4b", fontWeight: 500 }}>{p.page}</span>
            <span style={{ fontSize: 12, color: dark ? "#a78bfa" : "#7c3aed", fontWeight: 600 }}>{p.views}</span>
          </div>
        ))}
      </div>
      <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, padding: 22 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#e9d5ff" : "#4c1d95", marginBottom: 16 }}>Traffic Sources</div>
        {[{ src: "Direct", pct: 38 }, { src: "Google Search", pct: 28 }, { src: "Social Media", pct: 18 }, { src: "Referrals", pct: 10 }, { src: "Email", pct: 6 }].map((s, i) => (
          <div key={i} style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
              <span style={{ color: dark ? "#e9d5ff" : "#1e1b4b", fontWeight: 500 }}>{s.src}</span>
              <span style={{ color: dark ? "#a78bfa" : "#7c3aed", fontWeight: 600 }}>{s.pct}%</span>
            </div>
            <div style={{ height: 6, borderRadius: 3, background: dark ? "rgba(139,92,246,0.1)" : "rgba(139,92,246,0.06)" }}>
              <div style={{ height: "100%", borderRadius: 3, background: "linear-gradient(90deg, #7c3aed, #a855f7)", width: `${s.pct}%`, transition: "width 0.5s" }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const IssuesPanel = ({ dark }) => (
  <div>
    <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
      <button style={{ padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, background: "linear-gradient(135deg, #7c3aed, #a855f7)", color: "#fff" }}>+ Report Issue</button>
      <div style={{ display: "flex", gap: 8, fontSize: 11, color: dark ? "#a78bfa" : "#7c3aed" }}>
        <span style={{ padding: "4px 10px", borderRadius: 6, background: dark ? "rgba(239,68,68,0.12)" : "rgba(239,68,68,0.08)", color: dark ? "#f87171" : "#dc2626", fontWeight: 600 }}>2 Critical</span>
        <span style={{ padding: "4px 10px", borderRadius: 6, background: dark ? "rgba(249,115,22,0.12)" : "rgba(249,115,22,0.08)", color: dark ? "#fb923c" : "#ea580c", fontWeight: 600 }}>2 High</span>
        <span style={{ padding: "4px 10px", borderRadius: 6, background: dark ? "rgba(234,179,8,0.12)" : "rgba(234,179,8,0.08)", color: dark ? "#facc15" : "#ca8a04", fontWeight: 600 }}>2 Medium</span>
      </div>
    </div>
    <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, overflow: "hidden" }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${dark ? "rgba(139,92,246,0.12)" : "rgba(139,92,246,0.08)"}` }}>
              {["ID", "Title", "Priority", "Status", "Reporter", "Assigned", "Created"].map(h => (
                <th key={h} style={{ padding: "14px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: dark ? "#a78bfa" : "#7c3aed", textTransform: "uppercase", letterSpacing: 0.8 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MOCK_ISSUES.map(iss => (
              <tr key={iss.id} style={{ borderBottom: `1px solid ${dark ? "rgba(139,92,246,0.06)" : "rgba(139,92,246,0.04)"}` }}>
                <td style={{ padding: "12px 16px", fontWeight: 700, color: dark ? "#c4b5fd" : "#7c3aed", fontSize: 12 }}>{iss.id}</td>
                <td style={{ padding: "12px 16px", fontWeight: 600, color: dark ? "#f5f3ff" : "#1e1b4b" }}>{iss.title}</td>
                <td style={{ padding: "12px 16px" }}><Badge dark={dark}>{iss.priority}</Badge></td>
                <td style={{ padding: "12px 16px" }}><Badge dark={dark}>{iss.status}</Badge></td>
                <td style={{ padding: "12px 16px", color: dark ? "#c4b5fd" : "#6d28d9", fontSize: 12 }}>{iss.reporter}</td>
                <td style={{ padding: "12px 16px", color: dark ? "#a78bfa" : "#7c3aed", fontSize: 12 }}>{iss.assigned}</td>
                <td style={{ padding: "12px 16px", color: dark ? "#8b5cf6" : "#a78bfa", fontSize: 12 }}>{iss.created}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const LogsPanel = ({ dark }) => {
  const [filter, setFilter] = useState("all");
  const filtered = filter === "all" ? MOCK_LOGS : MOCK_LOGS.filter(l => l.type === filter);
  const typeColors = { user: "#a855f7", system: "#60a5fa", content: "#22c55e", support: "#facc15", security: "#f87171", analytics: "#c084fc", settings: "#fb923c" };
  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {["all", "user", "system", "content", "security", "support"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "6px 14px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 600, textTransform: "capitalize",
            background: filter === f ? (dark ? "#7c3aed" : "#7c3aed") : (dark ? "rgba(139,92,246,0.1)" : "rgba(139,92,246,0.06)"),
            color: filter === f ? "#fff" : (dark ? "#c4b5fd" : "#6d28d9"), transition: "all 0.2s"
          }}>{f}</button>
        ))}
      </div>
      <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, padding: 8 }}>
        {filtered.map((log, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderBottom: i < filtered.length - 1 ? `1px solid ${dark ? "rgba(139,92,246,0.06)" : "rgba(139,92,246,0.04)"}` : "none", borderRadius: 10, transition: "background 0.15s" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: typeColors[log.type] || "#a78bfa", flexShrink: 0 }} />
            <div style={{ fontSize: 11, color: dark ? "#a78bfa" : "#7c3aed", fontWeight: 600, width: 75, flexShrink: 0 }}>{log.time}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
              <div style={{ fontSize: 13, color: dark ? "#f5f3ff" : "#1e1b4b", fontWeight: 600 }}>{log.action}</div>
              <div style={{ fontSize: 11, color: dark ? "#a78bfa" : "#7c3aed" }}>by {log.user}</div>
            </div>
            <div style={{ fontSize: 11, color: dark ? "#8b5cf6" : "#c4b5fd", fontWeight: 500 }}>{log.detail}</div>
            <Badge dark={dark}>{log.type}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
};

const SupportPanel = ({ dark }) => (
  <div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 24 }}>
      <StatCard dark={dark} label="Open Tickets" value="18" change="-4" changeDir="down" icon="support" />
      <StatCard dark={dark} label="Avg Response" value="2h 14m" change="-18min" changeDir="down" icon="support" />
      <StatCard dark={dark} label="Satisfaction" value="94.2%" change="+1.8%" changeDir="up" icon="support" />
      <StatCard dark={dark} label="Resolved Today" value="12" change="+3" changeDir="up" icon="support" />
    </div>
    <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, overflow: "hidden" }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${dark ? "rgba(139,92,246,0.12)" : "rgba(139,92,246,0.08)"}` }}>
              {["Ticket ID", "Subject", "User", "Priority", "Status", "Created"].map(h => (
                <th key={h} style={{ padding: "14px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: dark ? "#a78bfa" : "#7c3aed", textTransform: "uppercase", letterSpacing: 0.8 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MOCK_TICKETS.map(t => (
              <tr key={t.id} style={{ borderBottom: `1px solid ${dark ? "rgba(139,92,246,0.06)" : "rgba(139,92,246,0.04)"}` }}>
                <td style={{ padding: "12px 16px", fontWeight: 700, color: dark ? "#c4b5fd" : "#7c3aed", fontSize: 12 }}>{t.id}</td>
                <td style={{ padding: "12px 16px", fontWeight: 600, color: dark ? "#f5f3ff" : "#1e1b4b" }}>{t.subject}</td>
                <td style={{ padding: "12px 16px", color: dark ? "#c4b5fd" : "#6d28d9", fontSize: 12 }}>{t.user}</td>
                <td style={{ padding: "12px 16px" }}><Badge dark={dark}>{t.priority}</Badge></td>
                <td style={{ padding: "12px 16px" }}><Badge dark={dark}>{t.status}</Badge></td>
                <td style={{ padding: "12px 16px", color: dark ? "#8b5cf6" : "#a78bfa", fontSize: 12 }}>{t.created}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const PaymentsPanel = ({ dark }) => {
  const transactions = [
    { id: "TXN-9001", user: "Aarav Mehta", plan: "Enterprise", amount: "₹49,999", status: "Completed", date: "Mar 28, 2026" },
    { id: "TXN-9000", user: "Sneha Patel", plan: "Pro", amount: "₹4,999", status: "Completed", date: "Mar 27, 2026" },
    { id: "TXN-8999", user: "Kiran Desai", plan: "Basic", amount: "₹999", status: "Pending", date: "Mar 27, 2026" },
    { id: "TXN-8998", user: "Priya Sharma", plan: "Pro", amount: "₹4,999", status: "Failed", date: "Mar 26, 2026" },
    { id: "TXN-8997", user: "Ravi Kumar", plan: "Basic", amount: "₹999", status: "Refunded", date: "Mar 25, 2026" },
  ];
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
        <StatCard dark={dark} label="Revenue (MTD)" value="₹8.4L" change="+18.2%" changeDir="up" icon="payments" />
        <StatCard dark={dark} label="Active Subs" value="847" change="+32" changeDir="up" icon="payments" />
        <StatCard dark={dark} label="Churn Rate" value="2.1%" change="-0.3%" changeDir="down" icon="payments" />
        <StatCard dark={dark} label="ARPU" value="₹3,200" change="+8.5%" changeDir="up" icon="payments" />
      </div>
      <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${dark ? "rgba(139,92,246,0.12)" : "rgba(139,92,246,0.08)"}` }}>
                {["Transaction", "User", "Plan", "Amount", "Status", "Date"].map(h => (
                  <th key={h} style={{ padding: "14px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: dark ? "#a78bfa" : "#7c3aed", textTransform: "uppercase", letterSpacing: 0.8 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transactions.map(t => (
                <tr key={t.id} style={{ borderBottom: `1px solid ${dark ? "rgba(139,92,246,0.06)" : "rgba(139,92,246,0.04)"}` }}>
                  <td style={{ padding: "12px 16px", fontWeight: 700, color: dark ? "#c4b5fd" : "#7c3aed", fontSize: 12 }}>{t.id}</td>
                  <td style={{ padding: "12px 16px", fontWeight: 600, color: dark ? "#f5f3ff" : "#1e1b4b" }}>{t.user}</td>
                  <td style={{ padding: "12px 16px" }}><Badge dark={dark}>{t.plan}</Badge></td>
                  <td style={{ padding: "12px 16px", color: dark ? "#e9d5ff" : "#1e1b4b", fontWeight: 700 }}>{t.amount}</td>
                  <td style={{ padding: "12px 16px" }}><Badge dark={dark}>{t.status}</Badge></td>
                  <td style={{ padding: "12px 16px", color: dark ? "#a78bfa" : "#7c3aed", fontSize: 12 }}>{t.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const NotificationsPanel = ({ dark }) => {
  const [emailNotif, setEmailNotif] = useState(true);
  const [pushNotif, setPushNotif] = useState(true);
  const [slackNotif, setSlackNotif] = useState(false);
  const [securityAlert, setSecurityAlert] = useState(true);
  const [issueAlert, setIssueAlert] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);

  const Toggle = ({ on, toggle }) => (
    <button onClick={toggle} style={{
      width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer", position: "relative",
      background: on ? "#7c3aed" : (dark ? "rgba(139,92,246,0.2)" : "rgba(139,92,246,0.12)"), transition: "all 0.25s"
    }}>
      <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: on ? 23 : 3, transition: "left 0.25s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
    </button>
  );

  return (
    <div style={{ maxWidth: 600 }}>
      <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, padding: 22 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#e9d5ff" : "#4c1d95", marginBottom: 20 }}>Notification Channels</div>
        {[
          { label: "Email Notifications", desc: "Receive alerts via email", on: emailNotif, toggle: () => setEmailNotif(!emailNotif) },
          { label: "Push Notifications", desc: "Browser & mobile push alerts", on: pushNotif, toggle: () => setPushNotif(!pushNotif) },
          { label: "Slack Integration", desc: "Post alerts to a Slack channel", on: slackNotif, toggle: () => setSlackNotif(!slackNotif) },
        ].map((item, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: i < 2 ? `1px solid ${dark ? "rgba(139,92,246,0.08)" : "rgba(139,92,246,0.06)"}` : "none" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: dark ? "#f5f3ff" : "#1e1b4b" }}>{item.label}</div>
              <div style={{ fontSize: 12, color: dark ? "#a78bfa" : "#7c3aed", marginTop: 2 }}>{item.desc}</div>
            </div>
            <Toggle on={item.on} toggle={item.toggle} />
          </div>
        ))}
      </div>
      <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, padding: 22, marginTop: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#e9d5ff" : "#4c1d95", marginBottom: 20 }}>Alert Types</div>
        {[
          { label: "Security Alerts", desc: "Failed logins, suspicious activity", on: securityAlert, toggle: () => setSecurityAlert(!securityAlert) },
          { label: "Issue Alerts", desc: "New critical/high issues reported", on: issueAlert, toggle: () => setIssueAlert(!issueAlert) },
          { label: "Weekly Digest", desc: "Summary of key metrics every Monday", on: weeklyDigest, toggle: () => setWeeklyDigest(!weeklyDigest) },
        ].map((item, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: i < 2 ? `1px solid ${dark ? "rgba(139,92,246,0.08)" : "rgba(139,92,246,0.06)"}` : "none" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: dark ? "#f5f3ff" : "#1e1b4b" }}>{item.label}</div>
              <div style={{ fontSize: 12, color: dark ? "#a78bfa" : "#7c3aed", marginTop: 2 }}>{item.desc}</div>
            </div>
            <Toggle on={item.on} toggle={item.toggle} />
          </div>
        ))}
      </div>
    </div>
  );
};

const SecurityPanel = ({ dark }) => {
  const secEvents = [
    { time: "09:32 AM", event: "Failed login attempt", detail: "IP: 192.168.1.45 — 3 failed attempts", severity: "High" },
    { time: "08:15 AM", event: "Password changed", detail: "User: priya@app.com", severity: "Info" },
    { time: "Yesterday", event: "New device login", detail: "User: aarav@app.com — Chrome / macOS", severity: "Medium" },
    { time: "Yesterday", event: "API key rotated", detail: "Key: sk_prod_*** rotated by admin", severity: "Info" },
    { time: "2 days ago", event: "Brute force blocked", detail: "IP: 203.0.113.42 — 15 attempts blocked", severity: "Critical" },
  ];
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
        <StatCard dark={dark} label="Threats Blocked" value="142" change="+8 today" changeDir="up" icon="security" />
        <StatCard dark={dark} label="Active Sessions" value="1,284" icon="security" />
        <StatCard dark={dark} label="2FA Adoption" value="78.3%" change="+4.1%" changeDir="up" icon="security" />
        <StatCard dark={dark} label="Last Audit" value="3d ago" icon="security" />
      </div>
      <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, padding: 22 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#e9d5ff" : "#4c1d95", marginBottom: 16 }}>Security Events</div>
        {secEvents.map((e, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0", borderBottom: i < secEvents.length - 1 ? `1px solid ${dark ? "rgba(139,92,246,0.06)" : "rgba(139,92,246,0.04)"}` : "none" }}>
            <div style={{ fontSize: 11, color: dark ? "#a78bfa" : "#7c3aed", fontWeight: 600, width: 80, flexShrink: 0 }}>{e.time}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, color: dark ? "#f5f3ff" : "#1e1b4b", fontWeight: 600 }}>{e.event}</div>
              <div style={{ fontSize: 11, color: dark ? "#a78bfa" : "#7c3aed", marginTop: 2 }}>{e.detail}</div>
            </div>
            <Badge dark={dark}>{e.severity}</Badge>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16 }}>
        <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#e9d5ff" : "#4c1d95", marginBottom: 14 }}>Security Policies</div>
          {["Enforce 2FA for all admins", "Password min 12 characters", "Session timeout: 30 min", "IP whitelist enabled", "Rate limiting: 100 req/min"].map((p, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", fontSize: 13, color: dark ? "#e9d5ff" : "#1e1b4b" }}>
              <span style={{ color: "#22c55e" }}>{ICONS.check}</span> {p}
            </div>
          ))}
        </div>
        <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, padding: 22 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#e9d5ff" : "#4c1d95", marginBottom: 14 }}>Quick Actions</div>
          {["Force logout all sessions", "Rotate API keys", "Run security audit", "Export security report", "Review blocked IPs"].map((a, i) => (
            <button key={i} style={{
              display: "block", width: "100%", padding: "10px 14px", marginBottom: 8, borderRadius: 8,
              border: `1px solid ${dark ? "rgba(139,92,246,0.2)" : "rgba(139,92,246,0.12)"}`,
              background: "transparent", color: dark ? "#c4b5fd" : "#7c3aed", fontSize: 13, fontWeight: 600,
              cursor: "pointer", textAlign: "left", transition: "all 0.15s"
            }}>{a}</button>
          ))}
        </div>
      </div>
    </div>
  );
};

const SettingsPanel = ({ dark }) => {
  const [appName, setAppName] = useState("My Application");
  const [maxUpload, setMaxUpload] = useState("10");
  const [maintenance, setMaintenance] = useState(false);
  const [signups, setSignups] = useState(true);
  const [cacheEnabled, setCacheEnabled] = useState(true);

  const Toggle = ({ on, toggle }) => (
    <button onClick={toggle} style={{
      width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer", position: "relative",
      background: on ? "#7c3aed" : (dark ? "rgba(139,92,246,0.2)" : "rgba(139,92,246,0.12)"), transition: "all 0.25s"
    }}>
      <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: on ? 23 : 3, transition: "left 0.25s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
    </button>
  );

  return (
    <div style={{ maxWidth: 600 }}>
      <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, padding: 22, marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#e9d5ff" : "#4c1d95", marginBottom: 20 }}>General Settings</div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: dark ? "#a78bfa" : "#7c3aed", marginBottom: 6, display: "block" }}>Application Name</label>
          <input value={appName} onChange={e => setAppName(e.target.value)} style={{
            width: "100%", padding: "10px 14px", borderRadius: 10, border: `1.5px solid ${dark ? "rgba(139,92,246,0.2)" : "rgba(139,92,246,0.15)"}`,
            background: dark ? "rgba(30,20,50,0.6)" : "rgba(255,255,255,0.8)", color: dark ? "#e9d5ff" : "#1e1b4b", fontSize: 14, outline: "none", boxSizing: "border-box"
          }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: dark ? "#a78bfa" : "#7c3aed", marginBottom: 6, display: "block" }}>Max Upload Size (MB)</label>
          <input value={maxUpload} onChange={e => setMaxUpload(e.target.value)} type="number" style={{
            width: "100%", padding: "10px 14px", borderRadius: 10, border: `1.5px solid ${dark ? "rgba(139,92,246,0.2)" : "rgba(139,92,246,0.15)"}`,
            background: dark ? "rgba(30,20,50,0.6)" : "rgba(255,255,255,0.8)", color: dark ? "#e9d5ff" : "#1e1b4b", fontSize: 14, outline: "none", boxSizing: "border-box"
          }} />
        </div>
      </div>
      <div style={{ background: dark ? "rgba(30,20,50,0.7)" : "rgba(255,255,255,0.85)", border: `1px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`, borderRadius: 16, padding: 22, marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#e9d5ff" : "#4c1d95", marginBottom: 20 }}>Feature Flags</div>
        {[
          { label: "Maintenance Mode", desc: "Disable app for all non-admin users", on: maintenance, toggle: () => setMaintenance(!maintenance) },
          { label: "Public Signups", desc: "Allow new user registrations", on: signups, toggle: () => setSignups(!signups) },
          { label: "Response Cache", desc: "Enable server-side caching", on: cacheEnabled, toggle: () => setCacheEnabled(!cacheEnabled) },
        ].map((item, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: i < 2 ? `1px solid ${dark ? "rgba(139,92,246,0.08)" : "rgba(139,92,246,0.06)"}` : "none" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: dark ? "#f5f3ff" : "#1e1b4b" }}>{item.label}</div>
              <div style={{ fontSize: 12, color: dark ? "#a78bfa" : "#7c3aed", marginTop: 2 }}>{item.desc}</div>
            </div>
            <Toggle on={item.on} toggle={item.toggle} />
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        <button style={{ padding: "10px 24px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, background: "linear-gradient(135deg, #7c3aed, #a855f7)", color: "#fff" }}>Save Changes</button>
        <button style={{ padding: "10px 24px", borderRadius: 10, border: `1.5px solid ${dark ? "rgba(139,92,246,0.25)" : "rgba(139,92,246,0.15)"}`, cursor: "pointer", fontSize: 13, fontWeight: 600, background: "transparent", color: dark ? "#c4b5fd" : "#7c3aed" }}>Reset</button>
      </div>
    </div>
  );
};

// ══════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════
export default function AdminDashboard() {
  const [dark, setDark] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchGlobal, setSearchGlobal] = useState("");

  const renderPanel = () => {
    switch (activeTab) {
      case "dashboard": return <DashboardPanel dark={dark} />;
      case "users": return <UsersPanel dark={dark} />;
      case "roles": return <RolesPanel dark={dark} />;
      case "content": return <ContentPanel dark={dark} />;
      case "analytics": return <AnalyticsPanel dark={dark} />;
      case "issues": return <IssuesPanel dark={dark} />;
      case "logs": return <LogsPanel dark={dark} />;
      case "support": return <SupportPanel dark={dark} />;
      case "payments": return <PaymentsPanel dark={dark} />;
      case "notifications": return <NotificationsPanel dark={dark} />;
      case "security": return <SecurityPanel dark={dark} />;
      case "settings": return <SettingsPanel dark={dark} />;
      default: return <DashboardPanel dark={dark} />;
    }
  };

  const currentLabel = NAV_ITEMS.find(n => n.id === activeTab)?.label || "Dashboard";

  return (
    <div style={{
      fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
      minHeight: "100vh",
      background: dark
        ? "linear-gradient(145deg, #0c0615 0%, #1a0d2e 30%, #120a20 60%, #0c0615 100%)"
        : "linear-gradient(145deg, #faf5ff 0%, #f3e8ff 30%, #ede9fe 60%, #faf5ff 100%)",
      display: "flex",
      transition: "all 0.35s ease",
      color: dark ? "#e9d5ff" : "#1e1b4b",
    }}>
      {/* ── Sidebar ── */}
      <aside style={{
        width: sidebarOpen ? 260 : 0,
        minHeight: "100vh",
        background: dark ? "rgba(15,8,30,0.85)" : "rgba(255,255,255,0.7)",
        borderRight: `1px solid ${dark ? "rgba(139,92,246,0.1)" : "rgba(139,92,246,0.08)"}`,
        backdropFilter: "blur(20px)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        transition: "width 0.3s ease",
        flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: "24px 20px 20px", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #7c3aed, #a855f7)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, fontWeight: 800, color: "#fff", flexShrink: 0
          }}>A</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: dark ? "#f5f3ff" : "#1e1b4b", letterSpacing: -0.3 }}>Admin Panel</div>
            <div style={{ fontSize: 10, color: dark ? "#8b5cf6" : "#a78bfa", fontWeight: 500, letterSpacing: 0.5 }}>CONTROL CENTER</div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: "8px 10px", overflowY: "auto" }}>
          {NAV_ITEMS.map(item => {
            const active = activeTab === item.id;
            return (
              <button key={item.id} onClick={() => setActiveTab(item.id)} style={{
                display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "11px 14px",
                borderRadius: 10, border: "none", cursor: "pointer", marginBottom: 2,
                background: active
                  ? (dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)")
                  : "transparent",
                color: active
                  ? (dark ? "#c4b5fd" : "#7c3aed")
                  : (dark ? "#8b8ba0" : "#6b7280"),
                fontSize: 13, fontWeight: active ? 600 : 500, textAlign: "left",
                transition: "all 0.2s",
                borderLeft: active ? `3px solid #7c3aed` : "3px solid transparent",
              }}>
                <span style={{ opacity: active ? 1 : 0.6 }}>{ICONS[item.icon]}</span>
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Bottom profile */}
        <div style={{ padding: "16px 20px", borderTop: `1px solid ${dark ? "rgba(139,92,246,0.08)" : "rgba(139,92,246,0.06)"}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 10,
              background: "linear-gradient(135deg, #a855f7, #7c3aed)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, fontWeight: 700, color: "#fff"
            }}>AM</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: dark ? "#f5f3ff" : "#1e1b4b" }}>Aarav Mehta</div>
              <div style={{ fontSize: 10, color: dark ? "#8b5cf6" : "#a78bfa" }}>Super Admin</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main area ── */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Header */}
        <header style={{
          padding: "14px 28px",
          display: "flex", alignItems: "center", gap: 16,
          borderBottom: `1px solid ${dark ? "rgba(139,92,246,0.08)" : "rgba(139,92,246,0.06)"}`,
          background: dark ? "rgba(15,8,30,0.5)" : "rgba(255,255,255,0.5)",
          backdropFilter: "blur(12px)",
        }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{
            background: "none", border: "none", cursor: "pointer", color: dark ? "#a78bfa" : "#7c3aed",
            display: "flex", alignItems: "center", padding: 4
          }}>{ICONS.menu}</button>

          <h1 style={{ fontSize: 18, fontWeight: 700, color: dark ? "#f5f3ff" : "#1e1b4b", margin: 0, letterSpacing: -0.3 }}>{currentLabel}</h1>

          <div style={{ flex: 1 }} />

          {/* Global search */}
          <div style={{ position: "relative", width: 260 }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: dark ? "#8b5cf6" : "#a78bfa" }}>{ICONS.search}</span>
            <input value={searchGlobal} onChange={e => setSearchGlobal(e.target.value)} placeholder="Search anything..." style={{
              width: "100%", padding: "9px 12px 9px 38px", borderRadius: 10,
              border: `1.5px solid ${dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.1)"}`,
              background: dark ? "rgba(30,20,50,0.5)" : "rgba(255,255,255,0.7)",
              color: dark ? "#e9d5ff" : "#1e1b4b", fontSize: 13, outline: "none", boxSizing: "border-box"
            }} />
          </div>

          {/* Notification bell */}
          <div style={{ position: "relative", cursor: "pointer", color: dark ? "#a78bfa" : "#7c3aed" }}>
            {ICONS.notifications}
            <span style={{
              position: "absolute", top: -4, right: -4, width: 16, height: 16, borderRadius: "50%",
              background: "#ef4444", fontSize: 9, fontWeight: 700, color: "#fff",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}>3</span>
          </div>

          <ThemeToggle dark={dark} toggle={() => setDark(!dark)} />
        </header>

        {/* Content */}
        <div style={{ flex: 1, padding: 28, overflowY: "auto" }}>
          {renderPanel()}
        </div>
      </main>
    </div>
  );
}
