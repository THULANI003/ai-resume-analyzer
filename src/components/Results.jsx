// This component displays everything Gemini returns
// It receives the parsed JSON object as a prop called "data"

function Results({ data, loading, error }) {
  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Analyzing your resume with AI...</p>
      </div>
    );
  }

  if (error) {
    return <div className="error-msg">❌ {error}</div>;
  }

  if (!data) return null;

  const scoreClass =
    data.matchScore >= 70 ? "high" : data.matchScore >= 40 ? "mid" : "low";

  const presentSkills = data.presentSkills ?? [];
  const missingSkills = data.missingSkills ?? [];
  const suggestions   = data.suggestions   ?? [];

  return (
    <div className="results-card">
      <div className="score-section">
        <div className={`score-circle ${scoreClass}`}>
          <span className="score-number">{data.matchScore}%</span>
          <span className="score-label">Match</span>
        </div>
        <p style={{ color: "#94a3b8", fontSize: "0.95rem" }}>{data.summary}</p>
      </div>

      <p className="section-title">✅ Matching Skills</p>
      <div className="skills-grid">
        {presentSkills.length > 0 ? (
          presentSkills.map((skill, i) => (
            <span key={`present-${i}-${skill}`} className="skill-tag present">
              {skill}
            </span>
          ))
        ) : (
          <span style={{ color: "#94a3b8", fontSize: "0.9rem" }}>None identified</span>
        )}
      </div>

      <p className="section-title">❌ Missing Skills</p>
      <div className="skills-grid">
        {missingSkills.length > 0 ? (
          missingSkills.map((skill, i) => (
            <span key={`missing-${i}-${skill}`} className="skill-tag missing">
              {skill}
            </span>
          ))
        ) : (
          <span style={{ color: "#94a3b8", fontSize: "0.9rem" }}>None identified</span>
        )}
      </div>

      <p className="section-title">💡 AI Suggestions</p>
      <ul className="suggestions-list">
        {suggestions.length > 0 ? (
          suggestions.map((s, i) => (
            <li key={`suggestion-${i}`}>{s}</li>
          ))
        ) : (
          <li style={{ color: "#94a3b8" }}>No suggestions returned.</li>
        )}
      </ul>
    </div>
  );
}

export default Results;