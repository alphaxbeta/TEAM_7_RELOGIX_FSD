import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./team.css";

export default function ViewMembers() {
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [searching, setSearching] = useState(false);

  const fetchMembers = useCallback(async (query = "") => {
    setSearching(true);
    try {
      const url = query ? `/api/members?search=${encodeURIComponent(query)}` : "/api/members";
      const res = await axios.get(url);
      setMembers(res.data);
      setError("");
    } catch {
      setError("Failed to load members. Make sure the backend server is running.");
    } finally {
      setLoading(false);
      setSearching(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMembers(search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search, fetchMembers]);

  return (
    <div className="team-page">
      {/* Header */}
      <div className="team-page-header">
        <button className="team-btn team-btn-outline" onClick={() => navigate("/team")}>
          ← Home
        </button>
        <h2 className="team-page-title">MEET OUR AMAZING TEAM</h2>
        <button className="team-btn team-btn-primary" onClick={() => navigate("/team/add")}>
          ➕ Add Member
        </button>
      </div>

      {/* Search Bar */}
      <div className="search-wrap">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            type="text"
            placeholder="Search by name, roll number, role, degree..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch("")}>✕</button>
          )}
        </div>
        {search && !searching && (
          <p className="search-result-count">
            {members.length === 0
              ? "No members found"
              : `${members.length} member${members.length > 1 ? "s" : ""} found`}
          </p>
        )}
      </div>

      {/* API Info Box */}
      <div className="api-info-box">
        <span className="api-info-title">🔗 API Endpoints</span>
        <div className="api-info-links">
          <a href="http://localhost:5000/api/members" target="_blank" rel="noreferrer" className="api-link">
            GET /api/members
          </a>
          <a href="http://localhost:5000/api/members/roll/[rollNumber]" target="_blank" rel="noreferrer" className="api-link">
            GET /api/members/roll/[rollNumber]
          </a>
        </div>
      </div>

      {loading && <div className="team-loading">⏳ Loading members...</div>}
      {error && <div className="team-alert team-alert-error">{error}</div>}

      {!loading && !error && members.length === 0 && !search && (
        <div className="team-empty">
          <p>No members yet. Add your first team member!</p>
          <button className="team-btn team-btn-primary" onClick={() => navigate("/team/add")}>
            ➕ Add Member
          </button>
        </div>
      )}

      {!loading && !error && members.length === 0 && search && (
        <div className="team-empty">
          <p>😕 No members match "<strong>{search}</strong>"</p>
          <button className="team-btn team-btn-outline" onClick={() => setSearch("")}>
            Clear Search
          </button>
        </div>
      )}

      {/* Members Grid */}
      <div className={`members-grid ${searching ? "members-searching" : ""}`}>
        {members.map((member) => (
          <div className="member-card" key={member._id}>
            <div className="member-card-img">
              {member.image ? (
                <img
                  src={`/${member.image}`}
                  alt={member.name}
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextSibling.style.display = "flex";
                  }}
                />
              ) : null}
              <div
                className="member-placeholder"
                style={{ display: member.image ? "none" : "flex" }}
              >
                <span>{member.name.charAt(0).toUpperCase()}</span>
              </div>
            </div>
            <div className="member-card-body">
              <h3 className="member-name">{member.name}</h3>
              <p className="member-roll">Roll No: {member.rollNumber}</p>
              <p className="member-role">{member.role}</p>
              <p className="member-degree">{member.degree} · {member.year}</p>
            </div>
            <div className="member-card-footer">
              <div className="card-btn-row">
                <button
                  className="team-btn team-btn-view"
                  onClick={() => navigate(`/team/members/${member._id}`)}
                >
                  VIEW DETAILS
                </button>
                <a
                  className="team-btn team-btn-json"
                  href={`http://localhost:5000/api/members/roll/${member.rollNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  title="View JSON by Roll Number"
                >
                  JSON
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
