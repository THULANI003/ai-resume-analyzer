// This component handles PDF file selection and text extraction
// pdf.js is a Mozilla library that reads PDF files in the browser
// without needing any server

import { useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

const MAX_FILE_SIZE_MB = 5;

function FileUpload({ onTextExtracted, onError }) {
  const [fileName, setFileName] = useState("");
  const [extracting, setExtracting] = useState(false);

  async function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      onError?.("Only PDF files are supported. Please upload a .pdf file.");
      return;
    }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      onError?.(`File is too large. Maximum size is ${MAX_FILE_SIZE_MB} MB.`);
      return;
    }

    setFileName(file.name);
    setExtracting(true);
    onError?.("");

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

      let fullText = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items.map((item) => item.str).join(" ");
        fullText += pageText + "\n";
      }

      if (!fullText.trim()) {
        onError?.(
          "No text could be extracted from this PDF. It may be a scanned image. Try a text-based PDF."
        );
        setFileName("");
        return;
      }

      onTextExtracted(fullText);
    } catch (err) {
      console.error("PDF extraction error:", err);
      onError?.("Failed to read the PDF. The file may be corrupted or password-protected.");
      setFileName("");
    } finally {
      setExtracting(false);
      e.target.value = "";
    }
  }

  return (
    <div className="card">
      <h2>📄 Your Resume</h2>
      <label className={`upload-area ${fileName ? "uploaded" : ""}`}>
        <input type="file" accept=".pdf" onChange={handleFile} />
        <div className="upload-icon">{fileName ? "✅" : "📁"}</div>
        {extracting ? (
          <p>Extracting text...</p>
        ) : fileName ? (
          <p className="file-name">{fileName}</p>
        ) : (
          <p>Click to upload your CV (PDF only, max {MAX_FILE_SIZE_MB} MB)</p>
        )}
      </label>
    </div>
  );
}

export default FileUpload;