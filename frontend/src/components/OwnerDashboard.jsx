import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import {
  Lock,
  LogOut,
  RefreshCw,
  Trash2,
  Users,
  Clock,
  CheckCircle2,
  MessageSquare,
  Search,
  UserPlus,
  IndianRupee,
  Calendar,
  Award,
  AlertTriangle,
  Snowflake,
  Play,
  Edit3,
  ArrowRightCircle,
  X,
  Download,
  Mail,
  Copy,
  Dumbbell,
} from "lucide-react";
import "./OwnerDashboard.css";

const API_BASE =
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:4000" : "");

const PLAN_OPTIONS = {
  Quarterly: { tenureMonths: 3, price: 18000 },
  "Half Yearly": { tenureMonths: 6, price: 34000 },
  Yearly: { tenureMonths: 12, price: 67000 },
};

const TRAINER_OPTIONS = ["Vikram Singh", "Ananya Rao", "Rohan Mehta", "Unassigned"];

const emptyMemberForm = {
  name: "",
  email: "",
  phone: "",
  plan: "Quarterly",
  tenureMonths: 3,
  startDate: new Date().toISOString().split("T")[0],
  trainer: "Vikram Singh",
  amountPaid: 18000,
  notes: "",
};

const getDaysRemaining = (endDate) => {
  if (!endDate) return 0;
  return Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24));
};

const getTenureProgress = (startDate, endDate) => {
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const now = Date.now();
  if (!start || !end || end <= start) return 100;
  const pct = ((now - start) / (end - start)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
};

const OwnerDashboard = () => {
  const [token, setToken] = useState(() => sessionStorage.getItem("ownerToken") || "");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("overview");
  const [inquiries, setInquiries] = useState([]);
  const [members, setMembers] = useState([]);
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(false);

  // Inquiry filters
  const [inquirySearch, setInquirySearch] = useState("");
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState("all");

  // Member filters & modal state
  const [memberSearch, setMemberSearch] = useState("");
  const [memberStatusFilter, setMemberStatusFilter] = useState("all");
  const [memberPlanFilter, setMemberPlanFilter] = useState("all");
  const [memberTrainerFilter, setMemberTrainerFilter] = useState("all");
  const [memberSort, setMemberSort] = useState("newest");
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [memberForm, setMemberForm] = useState(emptyMemberForm);
  const [savingMember, setSavingMember] = useState(false);

  const fetchAllData = useCallback(async (activeToken) => {
    if (!activeToken) return;
    setLoading(true);
    try {
      const headers = { "x-owner-token": activeToken };
      const [inqRes, memRes] = await Promise.all([
        axios.get(`${API_BASE}/api/owner/inquiries`, { headers }),
        axios.get(`${API_BASE}/api/owner/members`, { headers }),
      ]);
      setInquiries(inqRes.data.inquiries || []);
      setMembers(memRes.data.members || []);
      setSource(memRes.data.source || inqRes.data.source || "");
    } catch (error) {
      if (error.response?.status === 401) {
        sessionStorage.removeItem("ownerToken");
        setToken("");
        toast.error("Session expired. Please log in again.");
      } else {
        toast.error(error.response?.data?.message || "Failed to load dashboard data.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchAllData(token);
    }
  }, [token, fetchAllData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!password.trim()) return;
    setAuthLoading(true);
    try {
      const { data } = await axios.post(`${API_BASE}/api/owner/login`, { password });
      sessionStorage.setItem("ownerToken", data.token);
      setToken(data.token);
      setPassword("");
      toast.success("Welcome back, Owner!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid password.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("ownerToken");
    setToken("");
    setInquiries([]);
    setMembers([]);
  };

  // Inquiry Actions
  const handleInquiryStatusChange = async (id, newStatus) => {
    try {
      await axios.patch(
        `${API_BASE}/api/owner/inquiries/${id}`,
        { status: newStatus },
        { headers: { "x-owner-token": token } }
      );
      setInquiries((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status: newStatus } : item))
      );
      toast.success(`Inquiry marked as ${newStatus}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update inquiry.");
    }
  };

  const handleDeleteInquiry = async (id) => {
    try {
      await axios.delete(`${API_BASE}/api/owner/inquiries/${id}`, {
        headers: { "x-owner-token": token },
      });
      setInquiries((prev) => prev.filter((item) => item._id !== id));
      toast.success("Inquiry deleted.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete inquiry.");
    }
  };

  const handleConvertInquiry = async (inquiry) => {
    try {
      const { data } = await axios.post(
        `${API_BASE}/api/owner/inquiries/${inquiry._id}/convert`,
        { plan: "Quarterly", trainer: "Vikram Singh" },
        { headers: { "x-owner-token": token } }
      );
      setMembers((prev) => [data.member, ...prev]);
      setInquiries((prev) =>
        prev.map((item) => (item._id === inquiry._id ? { ...item, status: "resolved" } : item))
      );
      toast.success(`${inquiry.name} converted to gym member!`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to convert inquiry.");
    }
  };

  // Member Modal & CRUD Actions
  const openAddMemberModal = () => {
    setEditingMemberId(null);
    setMemberForm(emptyMemberForm);
    setShowMemberModal(true);
  };

  const openEditMemberModal = (member) => {
    setEditingMemberId(member._id);
    setMemberForm({
      name: member.name || "",
      email: member.email || "",
      phone: member.phone || "",
      plan: member.plan || "Quarterly",
      tenureMonths: member.tenureMonths || 3,
      startDate: member.startDate ? member.startDate.split("T")[0] : new Date().toISOString().split("T")[0],
      trainer: member.trainer || "Unassigned",
      amountPaid: member.amountPaid ?? 18000,
      notes: member.notes || "",
    });
    setShowMemberModal(true);
  };

  const handlePlanSelect = (selectedPlan) => {
    const meta = PLAN_OPTIONS[selectedPlan] || PLAN_OPTIONS.Quarterly;
    setMemberForm((prev) => ({
      ...prev,
      plan: selectedPlan,
      tenureMonths: meta.tenureMonths,
      amountPaid: meta.price,
    }));
  };

  const handleSaveMember = async (e) => {
    e.preventDefault();
    setSavingMember(true);
    const headers = { "x-owner-token": token };

    try {
      if (editingMemberId) {
        const { data } = await axios.patch(
          `${API_BASE}/api/owner/members/${editingMemberId}`,
          memberForm,
          { headers }
        );
        setMembers((prev) =>
          prev.map((m) => (m._id === editingMemberId ? data.member : m))
        );
        toast.success("Member updated successfully!");
      } else {
        const { data } = await axios.post(`${API_BASE}/api/owner/members`, memberForm, {
          headers,
        });
        setMembers((prev) => [data.member, ...prev]);
        toast.success("New member added!");
      }
      setShowMemberModal(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save member.");
    } finally {
      setSavingMember(false);
    }
  };

  const handleExtendTenure = async (member, monthsToAdd) => {
    try {
      const { data } = await axios.patch(
        `${API_BASE}/api/owner/members/${member._id}`,
        { extendMonths: monthsToAdd },
        { headers: { "x-owner-token": token } }
      );
      setMembers((prev) => prev.map((m) => (m._id === member._id ? data.member : m)));
      toast.success(`Extended ${member.name}'s tenure by ${monthsToAdd} months!`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to extend tenure.");
    }
  };

  const handleToggleFreeze = async (member) => {
    const nextStatus = member.membershipStatus === "frozen" ? "active" : "frozen";
    try {
      const { data } = await axios.patch(
        `${API_BASE}/api/owner/members/${member._id}`,
        { membershipStatus: nextStatus },
        { headers: { "x-owner-token": token } }
      );
      setMembers((prev) => prev.map((m) => (m._id === member._id ? data.member : m)));
      toast.success(
        nextStatus === "frozen"
          ? `${member.name}'s membership frozen.`
          : `${member.name}'s membership reactivated.`
      );
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status.");
    }
  };

  const handleDeleteMember = async (id, name) => {
    try {
      await axios.delete(`${API_BASE}/api/owner/members/${id}`, {
        headers: { "x-owner-token": token },
      });
      setMembers((prev) => prev.filter((m) => m._id !== id));
      toast.success(`Removed ${name} from members.`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete member.");
    }
  };

  const handleCopyEmail = (email) => {
    if (!email) return;
    navigator.clipboard?.writeText(email);
    toast.success(`Copied ${email}`);
  };

  const exportToCsv = (filename, headers, rows) => {
    const escapeCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const csvContent = [
      headers.map(escapeCell).join(","),
      ...rows.map((row) => row.map(escapeCell).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filename}`);
  };

  const handleExportMembers = () => {
    exportToCsv(
      "elite-edge-members.csv",
      ["Name", "Email", "Phone", "Plan", "Tenure (Months)", "Start Date", "End Date", "Trainer", "Status", "Amount Paid (INR)"],
      filteredMembers.map((m) => [
        m.name,
        m.email,
        m.phone || "",
        m.plan,
        m.tenureMonths,
        m.startDate ? new Date(m.startDate).toLocaleDateString() : "",
        m.endDate ? new Date(m.endDate).toLocaleDateString() : "",
        m.trainer || "Unassigned",
        m.membershipStatus,
        m.amountPaid ?? 0,
      ])
    );
  };

  const handleExportInquiries = () => {
    exportToCsv(
      "elite-edge-inquiries.csv",
      ["Name", "Email", "Current Weight (kg)", "Goal Weight (kg)", "Status", "Date", "Message"],
      filteredInquiries.map((i) => [
        i.name,
        i.email,
        i.currentWeight ?? "",
        i.goalWeight ?? "",
        i.status || "new",
        i.createdAt ? new Date(i.createdAt).toLocaleDateString() : "",
        i.message,
      ])
    );
  };

  if (!token) {
    return (
      <section className="section owner-section">
        <div className="container">
          <div className="owner-login-card glass-card">
            <div className="owner-login-icon">
              <Lock size={28} />
            </div>
            <h2>
              Owner <span className="highlight">Portal</span>
            </h2>
            <p>Enter the owner password to manage gym members, tenures, revenue, and inquiries.</p>
            <form onSubmit={handleLogin} className="owner-login-form">
              <div className="input-group">
                <label>Owner Password</label>
                <input
                  type="password"
                  className="input-field"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter owner password"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-100" disabled={authLoading}>
                {authLoading ? "Signing in..." : "Access Dashboard"}
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  // Computed Analytics
  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.membershipStatus === "active").length;
  const attentionMembers = members.filter(
    (m) => m.membershipStatus === "expiring" || m.membershipStatus === "expired"
  );
  const totalRevenue = members.reduce((sum, m) => sum + Number(m.amountPaid || 0), 0);
  const avgTenure = totalMembers
    ? (members.reduce((sum, m) => sum + Number(m.tenureMonths || 0), 0) / totalMembers).toFixed(1)
    : 0;
  const pendingInquiries = inquiries.filter((i) => (i.status || "new") !== "resolved").length;

  const planCounts = ["Quarterly", "Half Yearly", "Yearly"].map((plan) => ({
    plan,
    count: members.filter((m) => m.plan === plan).length,
  }));

  const trainerCounts = TRAINER_OPTIONS.filter((t) => t !== "Unassigned").map((trainer) => ({
    trainer,
    count: members.filter((m) => m.trainer === trainer).length,
  }));

  // Filtered & Sorted Lists
  const filteredMembers = members
    .filter((m) => {
      const matchesStatus =
        memberStatusFilter === "all" || m.membershipStatus === memberStatusFilter;
      const matchesPlan = memberPlanFilter === "all" || m.plan === memberPlanFilter;
      const matchesTrainer =
        memberTrainerFilter === "all" || (m.trainer || "Unassigned") === memberTrainerFilter;
      const q = memberSearch.toLowerCase();
      const matchesSearch =
        !q ||
        m.name?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        m.phone?.toLowerCase().includes(q) ||
        m.trainer?.toLowerCase().includes(q);
      return matchesStatus && matchesPlan && matchesTrainer && matchesSearch;
    })
    .sort((a, b) => {
      if (memberSort === "expiring") {
        return new Date(a.endDate) - new Date(b.endDate);
      }
      if (memberSort === "tenure") {
        return Number(b.tenureMonths || 0) - Number(a.tenureMonths || 0);
      }
      if (memberSort === "revenue") {
        return Number(b.amountPaid || 0) - Number(a.amountPaid || 0);
      }
      return new Date(b.createdAt || b.startDate) - new Date(a.createdAt || a.startDate);
    });

  const filteredInquiries = inquiries.filter((item) => {
    const itemStatus = item.status || "new";
    const matchesStatus =
      inquiryStatusFilter === "all" || itemStatus === inquiryStatusFilter;
    const q = inquirySearch.toLowerCase();
    const matchesSearch =
      !q ||
      item.name?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      item.message?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <section className="section owner-section">
      <div className="container">
        <div className="owner-header">
          <div>
            <h2 className="owner-title">
              Owner <span className="highlight">Dashboard</span>
            </h2>
            <p className="owner-subtitle">
              Full gym management: member tenures, trainer assignments, revenue & lead conversion.
              {source && (
                <span className="source-pill">
                  Storage: {source === "mongodb" ? "MongoDB" : "Local JSON"}
                </span>
              )}
            </p>
          </div>
          <div className="owner-header-actions">
            <button
              type="button"
              className="btn btn-outline owner-btn"
              onClick={openAddMemberModal}
            >
              <UserPlus size={16} /> Add Member
            </button>
            <button
              type="button"
              className="btn btn-outline owner-btn"
              onClick={() => fetchAllData(token)}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? "spin" : ""} /> Refresh
            </button>
            <button type="button" className="btn btn-primary owner-btn" onClick={handleLogout}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="owner-tabs">
          <button
            type="button"
            className={`owner-tab ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            Overview & Analytics
          </button>
          <button
            type="button"
            className={`owner-tab ${activeTab === "members" ? "active" : ""}`}
            onClick={() => setActiveTab("members")}
          >
            Members & Tenure ({totalMembers})
          </button>
          <button
            type="button"
            className={`owner-tab ${activeTab === "trainers" ? "active" : ""}`}
            onClick={() => setActiveTab("trainers")}
          >
            Trainers ({TRAINER_OPTIONS.length - 1})
          </button>
          <button
            type="button"
            className={`owner-tab ${activeTab === "inquiries" ? "active" : ""}`}
            onClick={() => setActiveTab("inquiries")}
          >
            Inquiries & Leads ({inquiries.length})
          </button>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="owner-overview">
            <div className="owner-stats-grid">
              <div className="owner-stat-card glass-card">
                <div className="stat-icon">
                  <Users size={22} />
                </div>
                <div>
                  <h3>{totalMembers}</h3>
                  <p>Total Members</p>
                </div>
              </div>
              <div className="owner-stat-card glass-card">
                <div className="stat-icon resolved">
                  <CheckCircle2 size={22} />
                </div>
                <div>
                  <h3>{activeMembers}</h3>
                  <p>Active Members</p>
                </div>
              </div>
              <div className="owner-stat-card glass-card">
                <div className="stat-icon new">
                  <AlertTriangle size={22} />
                </div>
                <div>
                  <h3>{attentionMembers.length}</h3>
                  <p>Expiring / Expired</p>
                </div>
              </div>
              <div className="owner-stat-card glass-card">
                <div className="stat-icon contacted">
                  <IndianRupee size={22} />
                </div>
                <div>
                  <h3>₹{totalRevenue.toLocaleString()}</h3>
                  <p>Total Revenue</p>
                </div>
              </div>
              <div className="owner-stat-card glass-card">
                <div className="stat-icon">
                  <Calendar size={22} />
                </div>
                <div>
                  <h3>{avgTenure} mo</h3>
                  <p>Average Tenure</p>
                </div>
              </div>
              <div className="owner-stat-card glass-card">
                <div className="stat-icon new">
                  <MessageSquare size={22} />
                </div>
                <div>
                  <h3>{pendingInquiries}</h3>
                  <p>Open Inquiries</p>
                </div>
              </div>
            </div>

            <div className="analytics-grid">
              <div className="glass-card analytics-card">
                <h3>
                  <Award size={18} className="highlight" /> Plan Distribution
                </h3>
                <div className="distribution-list">
                  {planCounts.map(({ plan, count }) => {
                    const pct = totalMembers ? Math.round((count / totalMembers) * 100) : 0;
                    return (
                      <div key={plan} className="dist-item">
                        <div className="dist-label">
                          <span>{plan}</span>
                          <span>
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="dist-bar-bg">
                          <div className="dist-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="glass-card analytics-card">
                <h3>
                  <Users size={18} className="highlight" /> Trainer Workload
                </h3>
                <div className="distribution-list">
                  {trainerCounts.map(({ trainer, count }) => {
                    const pct = totalMembers ? Math.round((count / totalMembers) * 100) : 0;
                    return (
                      <div key={trainer} className="dist-item">
                        <div className="dist-label">
                          <span>{trainer}</span>
                          <span>{count} members</span>
                        </div>
                        <div className="dist-bar-bg">
                          <div className="dist-bar-fill secondary" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="glass-card attention-card">
              <div className="attention-header">
                <h3>Memberships Needing Renewal</h3>
                <button
                  type="button"
                  className="filter-pill active"
                  onClick={() => setActiveTab("members")}
                >
                  Manage All Members
                </button>
              </div>
              {attentionMembers.length === 0 ? (
                <p className="owner-muted">All memberships are in good standing.</p>
              ) : (
                <div className="attention-list">
                  {attentionMembers.map((m) => {
                    const days = getDaysRemaining(m.endDate);
                    return (
                      <div key={m._id} className="attention-row">
                        <div>
                          <strong>{m.name}</strong>
                          <span className="inquiry-email">
                            {" "}
                            · {m.plan} ({m.tenureMonths} mo) · Trainer: {m.trainer}
                          </span>
                        </div>
                        <div className="attention-actions">
                          <span className={`status-badge ${m.membershipStatus}`}>
                            {days < 0 ? `Expired ${Math.abs(days)}d ago` : `${days}d left`}
                          </span>
                          <button
                            type="button"
                            className="extend-btn"
                            onClick={() => handleExtendTenure(m, 3)}
                          >
                            +3M Renew
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MEMBERS & TENURE */}
        {activeTab === "members" && (
          <div className="owner-members">
            <div className="owner-controls glass-card">
              <div className="owner-search">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search members by name, email, phone, or trainer..."
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                />
              </div>
              <div className="owner-filters">
                {["all", "active", "expiring", "expired", "frozen"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-pill ${memberStatusFilter === st ? "active" : ""}`}
                    onClick={() => setMemberStatusFilter(st)}
                  >
                    {st.charAt(0).toUpperCase() + st.slice(1)}
                  </button>
                ))}
              </div>
              <select
                className="status-select"
                value={memberPlanFilter}
                onChange={(e) => setMemberPlanFilter(e.target.value)}
                aria-label="Filter by plan"
              >
                <option value="all">All Plans</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Half Yearly">Half Yearly</option>
                <option value="Yearly">Yearly</option>
              </select>
              <select
                className="status-select"
                value={memberTrainerFilter}
                onChange={(e) => setMemberTrainerFilter(e.target.value)}
                aria-label="Filter by trainer"
              >
                <option value="all">All Trainers</option>
                {TRAINER_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                className="status-select"
                value={memberSort}
                onChange={(e) => setMemberSort(e.target.value)}
                aria-label="Sort members"
              >
                <option value="newest">Sort: Newest</option>
                <option value="expiring">Sort: Expiring Soonest</option>
                <option value="tenure">Sort: Longest Tenure</option>
                <option value="revenue">Sort: Highest Paid</option>
              </select>
              <button
                type="button"
                className="action-icon-btn"
                onClick={handleExportMembers}
                title="Export filtered members to CSV"
              >
                <Download size={15} /> Export CSV
              </button>
            </div>

            {loading ? (
              <div className="owner-empty glass-card">Loading members...</div>
            ) : filteredMembers.length === 0 ? (
              <div className="owner-empty glass-card">No members match your filters.</div>
            ) : (
              <div className="members-grid">
                {filteredMembers.map((member) => {
                  const daysLeft = getDaysRemaining(member.endDate);
                  const progressPct = getTenureProgress(member.startDate, member.endDate);
                  return (
                    <div key={member._id} className="member-card glass-card">
                      <div className="inquiry-top">
                        <div>
                          <h4>{member.name}</h4>
                          <span className="inquiry-email">
                            {member.email}
                            {member.phone ? ` · ${member.phone}` : ""}
                          </span>
                        </div>
                        <span className={`status-badge ${member.membershipStatus}`}>
                          {member.membershipStatus}
                        </span>
                      </div>

                      <div className="member-meta-grid">
                        <div>
                          <span className="meta-label">Plan</span>
                          <strong>{member.plan}</strong>
                        </div>
                        <div>
                          <span className="meta-label">Tenure</span>
                          <strong>{member.tenureMonths} Months</strong>
                        </div>
                        <div>
                          <span className="meta-label">Trainer</span>
                          <strong>{member.trainer || "Unassigned"}</strong>
                        </div>
                        <div>
                          <span className="meta-label">Paid</span>
                          <strong>₹{Number(member.amountPaid || 0).toLocaleString()}</strong>
                        </div>
                      </div>

                      <div className="tenure-progress-box">
                        <div className="tenure-dates">
                          <span>
                            Start: {new Date(member.startDate).toLocaleDateString()}
                          </span>
                          <span>
                            End: {new Date(member.endDate).toLocaleDateString()} (
                            {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`})
                          </span>
                        </div>
                        <div className="dist-bar-bg">
                          <div
                            className={`dist-bar-fill ${
                              member.membershipStatus === "expired"
                                ? "danger"
                                : member.membershipStatus === "expiring"
                                ? "warning"
                                : ""
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>

                      {member.notes && <p className="member-notes">{member.notes}</p>}

                      <div className="member-actions">
                        <div className="member-quick-btns">
                          <button
                            type="button"
                            className="extend-btn"
                            onClick={() => handleExtendTenure(member, 3)}
                            title="Extend tenure by 3 months"
                          >
                            +3M
                          </button>
                          <button
                            type="button"
                            className="extend-btn"
                            onClick={() => handleExtendTenure(member, 6)}
                            title="Extend tenure by 6 months"
                          >
                            +6M
                          </button>
                          <button
                            type="button"
                            className="action-icon-btn"
                            onClick={() => handleToggleFreeze(member)}
                            title={
                              member.membershipStatus === "frozen"
                                ? "Activate membership"
                                : "Freeze membership"
                            }
                          >
                            {member.membershipStatus === "frozen" ? (
                              <>
                                <Play size={14} /> Activate
                              </>
                            ) : (
                              <>
                                <Snowflake size={14} /> Freeze
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            className="action-icon-btn"
                            onClick={() => openEditMemberModal(member)}
                          >
                            <Edit3 size={14} /> Edit
                          </button>
                          <a
                            href={`mailto:${member.email}?subject=Elite%20Edge%20Fitness%20Membership`}
                            className="action-icon-btn"
                            title={`Email ${member.name}`}
                          >
                            <Mail size={14} />
                          </a>
                          <button
                            type="button"
                            className="action-icon-btn"
                            onClick={() => handleCopyEmail(member.email)}
                            title="Copy email"
                          >
                            <Copy size={14} />
                          </button>
                        </div>

                        <button
                          type="button"
                          className="delete-inquiry-btn"
                          onClick={() => handleDeleteMember(member._id, member.name)}
                          aria-label={`Delete ${member.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: TRAINERS */}
        {activeTab === "trainers" && (
          <div className="trainers-grid">
            {TRAINER_OPTIONS.filter((t) => t !== "Unassigned").map((trainer) => {
              const assigned = members.filter((m) => m.trainer === trainer);
              const activeCount = assigned.filter((m) => m.membershipStatus === "active").length;
              const attentionCount = assigned.filter(
                (m) => m.membershipStatus === "expiring" || m.membershipStatus === "expired"
              ).length;
              const trainerRevenue = assigned.reduce(
                (sum, m) => sum + Number(m.amountPaid || 0),
                0
              );
              const trainerAvgTenure = assigned.length
                ? (
                    assigned.reduce((sum, m) => sum + Number(m.tenureMonths || 0), 0) /
                    assigned.length
                  ).toFixed(1)
                : 0;

              return (
                <div key={trainer} className="trainer-card glass-card">
                  <div className="trainer-card-header">
                    <div className="stat-icon new">
                      <Dumbbell size={22} />
                    </div>
                    <div>
                      <h4>{trainer}</h4>
                      <span className="inquiry-email">Elite Edge Coach</span>
                    </div>
                  </div>

                  <div className="member-meta-grid">
                    <div>
                      <span className="meta-label">Assigned Members</span>
                      <strong>{assigned.length}</strong>
                    </div>
                    <div>
                      <span className="meta-label">Active / Attention</span>
                      <strong>
                        {activeCount} / {attentionCount}
                      </strong>
                    </div>
                    <div>
                      <span className="meta-label">Revenue Managed</span>
                      <strong>₹{trainerRevenue.toLocaleString()}</strong>
                    </div>
                    <div>
                      <span className="meta-label">Avg Tenure</span>
                      <strong>{trainerAvgTenure} mo</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline w-100 owner-btn"
                    onClick={() => {
                      setMemberTrainerFilter(trainer);
                      setMemberStatusFilter("all");
                      setMemberPlanFilter("all");
                      setActiveTab("members");
                    }}
                  >
                    View {trainer.split(" ")[0]}'s Members
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 4: INQUIRIES & LEADS */}
        {activeTab === "inquiries" && (
          <div>
            <div className="owner-controls glass-card">
              <div className="owner-search">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search by name, email, or message..."
                  value={inquirySearch}
                  onChange={(e) => setInquirySearch(e.target.value)}
                />
              </div>
              <div className="owner-filters">
                {["all", "new", "contacted", "resolved"].map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`filter-pill ${inquiryStatusFilter === status ? "active" : ""}`}
                    onClick={() => setInquiryStatusFilter(status)}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="action-icon-btn"
                onClick={handleExportInquiries}
                title="Export filtered inquiries to CSV"
              >
                <Download size={15} /> Export CSV
              </button>
            </div>

            {loading ? (
              <div className="owner-empty glass-card">Loading inquiries...</div>
            ) : filteredInquiries.length === 0 ? (
              <div className="owner-empty glass-card">
                No inquiries match your current filter.
              </div>
            ) : (
              <div className="inquiries-list">
                {filteredInquiries.map((item) => {
                  const currentStatus = item.status || "new";
                  return (
                    <div key={item._id} className="inquiry-card glass-card">
                      <div className="inquiry-top">
                        <div>
                          <h4>{item.name}</h4>
                          <span className="inquiry-email">{item.email}</span>
                        </div>
                        <div className="inquiry-meta">
                          <span className={`status-badge ${currentStatus}`}>
                            {currentStatus}
                          </span>
                          <span className="inquiry-date">
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleDateString()
                              : "—"}
                          </span>
                        </div>
                      </div>

                      {(item.currentWeight || item.goalWeight) && (
                        <div className="inquiry-weights">
                          {item.currentWeight && (
                            <span>
                              Current: <strong>{item.currentWeight} kg</strong>
                            </span>
                          )}
                          {item.goalWeight && (
                            <span>
                              Goal: <strong>{item.goalWeight} kg</strong>
                            </span>
                          )}
                        </div>
                      )}

                      <p className="inquiry-message">{item.message}</p>

                      <div className="inquiry-actions">
                        <div className="member-quick-btns">
                          <select
                            className="status-select"
                            value={currentStatus}
                            onChange={(e) => handleInquiryStatusChange(item._id, e.target.value)}
                            aria-label={`Update status for ${item.name}`}
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="resolved">Resolved</option>
                          </select>

                          <button
                            type="button"
                            className="convert-btn"
                            onClick={() => handleConvertInquiry(item)}
                          >
                            <ArrowRightCircle size={15} /> Convert to Member
                          </button>

                          <a
                            href={`mailto:${item.email}?subject=Re:%20Elite%20Edge%20Fitness%20Inquiry`}
                            className="action-icon-btn"
                            title={`Email ${item.name}`}
                          >
                            <Mail size={14} /> Email
                          </a>

                          <button
                            type="button"
                            className="action-icon-btn"
                            onClick={() => handleCopyEmail(item.email)}
                            title="Copy email"
                          >
                            <Copy size={14} />
                          </button>
                        </div>

                        <button
                          type="button"
                          className="delete-inquiry-btn"
                          onClick={() => handleDeleteInquiry(item._id)}
                          aria-label={`Delete inquiry from ${item.name}`}
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ADD / EDIT MEMBER MODAL */}
      {showMemberModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card glass-card">
            <div className="modal-header">
              <h3>{editingMemberId ? "Edit Member" : "Add New Member"}</h3>
              <button
                type="button"
                className="chatbot-close"
                onClick={() => setShowMemberModal(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveMember} className="modal-form">
              <div className="modal-row">
                <div className="input-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    className="input-field"
                    value={memberForm.name}
                    onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Email</label>
                  <input
                    type="email"
                    className="input-field"
                    value={memberForm.email}
                    onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="modal-row">
                <div className="input-group">
                  <label>Phone</label>
                  <input
                    type="text"
                    className="input-field"
                    value={memberForm.phone}
                    onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div className="input-group">
                  <label>Assigned Trainer</label>
                  <select
                    className="input-field"
                    value={memberForm.trainer}
                    onChange={(e) => setMemberForm({ ...memberForm, trainer: e.target.value })}
                  >
                    {TRAINER_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="modal-row">
                <div className="input-group">
                  <label>Membership Plan</label>
                  <select
                    className="input-field"
                    value={memberForm.plan}
                    onChange={(e) => handlePlanSelect(e.target.value)}
                  >
                    <option value="Quarterly">Quarterly (3 Months)</option>
                    <option value="Half Yearly">Half Yearly (6 Months)</option>
                    <option value="Yearly">Yearly (12 Months)</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>Tenure (Months)</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    className="input-field"
                    value={memberForm.tenureMonths}
                    onChange={(e) =>
                      setMemberForm({ ...memberForm, tenureMonths: Number(e.target.value) })
                    }
                    required
                  />
                </div>
              </div>

              <div className="modal-row">
                <div className="input-group">
                  <label>Start Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={memberForm.startDate}
                    onChange={(e) => setMemberForm({ ...memberForm, startDate: e.target.value })}
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Amount Paid (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="input-field"
                    value={memberForm.amountPaid}
                    onChange={(e) =>
                      setMemberForm({ ...memberForm, amountPaid: Number(e.target.value) })
                    }
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Notes / Goals</label>
                <input
                  type="text"
                  className="input-field"
                  value={memberForm.notes}
                  onChange={(e) => setMemberForm({ ...memberForm, notes: e.target.value })}
                  placeholder="e.g. Strength training, morning batch"
                />
              </div>

              <button type="submit" className="btn btn-primary w-100" disabled={savingMember}>
                {savingMember
                  ? "Saving..."
                  : editingMemberId
                  ? "Update Member"
                  : "Create Member"}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

export default OwnerDashboard;
