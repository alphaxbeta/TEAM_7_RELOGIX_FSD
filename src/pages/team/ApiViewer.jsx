import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./team.css";

export default function ApiViewer() {
  const navigate = useNavigate();
  const [allMembers, setAllMembers] = useState(null);
  const [allLoading, setAllLoading] = useState(true);
  const [rollInput, setRollInput] = useState("");
  const [rollResult, setRollResult] = useState(null);
  const [rollError, setRollError] = useState("");
  const [rollLoading, setRollLoading] = useState(false);

  // Load all members on mount
  useEffect(() => {
    axios.get("/api/members")
      .then(res => { setAllMembers(res.data); setAllLoading(false); })
      .catch(() => { setAllMembers({ error: "Failed to fetch. Is the backend running?" }); setAllLoading(false); });
  }, []);

  const searchByRoll = async () => {
    if (!rollInput.trim()) return;
    setRollLoading(true);
    setRollResult(null);
    setRollError("");
    try {
      const res = await axios.get(`/api/members/roll/${rollInput.trim()}`);
      setRollResult(res.data);
    } catch (err) {
      setRollError(err.response?.data?.message || "Member not found.");
      setRollResult(null);
    } finally {
      setRollLoading(false);
    }
  };

  return (
    <div className="team-page">
      <div className="api-viewer-wrap">

        {/* Header */}
         <div className="api-header">
          <button className="team-btn team-btn-outline" onClick={() => navigate("/team")}>← Back</button>
          <h2 className="team-page-title" style={{ flex: 1 }}></h2>
        </div> 

        {/* ── Section 1: All Members ── */}
        <div className="api-section">
          <div className="api-section-title">
            <span className="api-method get">GET</span>
            <span className="api-url">/api/members</span>
            <span className="api-desc">— All members in JSON</span>
          </div>
          <div className="api-json-box">
            {allLoading
              ? <span className="api-muted">Loading...</span>
              : <pre>{JSON.stringify(allMembers, null, 2)}</pre>
            }
          </div>
        </div>

        {/* ── Section 2: Filter by Roll Number ── */}
        <div className="api-section">
          <div className="api-section-title">
            <span className="api-method get">GET</span>
            <span className="api-url">/api/members/roll/<span className="api-param">:rollNumber</span></span>
            <span className="api-desc">— Filter by Roll Number</span>
          </div>

          <div className="api-search-row">
            <input
              className="team-input"
              style={{ maxWidth: 260 }}
              placeholder="Enter Roll Number (e.g. 21BCA001)"
              value={rollInput}
              onChange={e => setRollInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && searchByRoll()}
            />
            <button
              className="team-btn team-btn-primary"
              onClick={searchByRoll}
              disabled={rollLoading}
            >
              {rollLoading ? "Searching..." : "🔍 Search"}
            </button>
          </div>

          {rollError && (
            <div className="team-alert team-alert-error" style={{ marginTop: "1rem" }}>{rollError}</div>
          )}

          {rollResult && (
            <div className="api-json-box" style={{ marginTop: "1rem" }}>
              <pre>{JSON.stringify(rollResult, null, 2)}</pre>
            </div>
          )}

          {!rollResult && !rollError && !rollLoading && (
            <div className="api-json-box" style={{ marginTop: "1rem" }}>
              <span className="api-muted">Enter a roll number above and click Search to see the result.</span>
            </div>
          )}
        </div>

        {/* ── Section 3: URL Reference ── */}
        <div className="api-section">
          <div className="api-section-title">
            <span style={{ fontWeight: 700, color: "#555" }}>📎 Direct Browser URLs</span>
          </div>
          <div className="api-url-list">
            <div className="api-url-item">
              <span className="api-method get">GET</span>
              <code>http://localhost:5000/api/members</code>
              <span className="api-desc">All members</span>
            </div>
            <div className="api-url-item">
              <span className="api-method get">GET</span>
              <code>http://localhost:5000/api/members/roll/&#123;rollNumber&#125;</code>
              <span className="api-desc">By roll number</span>
            </div>
            <div className="api-url-item">
              <span className="api-method get">GET</span>
              <code>http://localhost:5000/api/members/&#123;mongoId&#125;</code>
              <span className="api-desc">By MongoDB ID</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
