// Simple controlled textarea component
// "controlled" means React manages the value through state

function JobDescription({ value, onChange }) {
  return (
    <div className="card">
      <h2>💼 Job Description</h2>
      <textarea
        rows={8}
        placeholder="Paste the job description here..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default JobDescription;