function AnalyzeButton({ onClick, disabled, loading }) {
  return (
    <button
      className="analyze-btn"
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? "Analyzing..." : "🔍 Analyze My Resume"}
    </button>
  );
}

export default AnalyzeButton;