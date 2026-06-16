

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


  const isRequestingRef = useRef(false);

  async function handleAnalyze() {
    if (isRequestingRef.current) return; 

    isRequestingRef.current = true; 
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