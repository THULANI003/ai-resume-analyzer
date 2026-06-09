// App.jsx is the "parent" component
// It holds all the state and passes data down to children

import { useState, useRef } from "react";
import FileUpload from "./components/FileUpload";
import JobDescription from "./components/JobDescription";
import AnalyzeButton from "./components/AnalyzeButton";
import Results from "./components/Results";
import { analyzeResume } from "./utils/gemini";
import "./App.css";

function App() {
  const [resumeText, setResumeText] = useState("");
  const [jobDesc, setJobDesc]       = useState("");
  const [results, setResults]       = useState(null);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");

  // Ref-based lock — prevents duplicate requests from double-clicks
  // or React Strict Mode double-invocations. useRef doesn't cause
  // re-renders, which is exactly right for a mutex.
  const isRequestingRef = useRef(false);

  async function handleAnalyze() {
    if (isRequestingRef.current) return; // already in flight → bail

    isRequestingRef.current = true; // acquire lock
    setLoading(true);
    setError("");
    setResults(null);

    try {
      const data = await analyzeResume(resumeText, jobDesc);
      setResults(data);
    } catch (err) {
      setError(err.message || "Something went wrong. Try again.");
      console.error(err);
    } finally {
      // Always release — whether success, error, or thrown exception
      setLoading(false);
      isRequestingRef.current = false;
    }
  }

  const canAnalyze = resumeText.trim() && jobDesc.trim();

  return (
    <div className="app">
      <div className="header">
        <h1>AI Resume Analyzer</h1>
        <p>Upload your CV and a job description to see how well you match</p>
      </div>

      <FileUpload
        onTextExtracted={(text) => { setResumeText(text); setError(""); }}
        onError={setError}
      />
      <JobDescription value={jobDesc} onChange={setJobDesc} />
      <AnalyzeButton
        onClick={handleAnalyze}
        disabled={!canAnalyze}
        loading={loading}
      />
      <Results data={results} loading={loading} error={error} />
    </div>
  );
}

export default App;