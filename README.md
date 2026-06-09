# 🤖 AI Resume Analyzer

An AI-powered web app that compares your resume against a job description and gives instant feedback — including a match score, skills you have, skills you're missing, and personalized suggestions to improve your resume.

Built with **React**, **Vite**, **PDF.js**, and **Google Gemini AI**.

---

## 📸 Screenshots

### 1. Upload Your Resume & Paste Job Description
![Upload Screen](screenshots/screenshot1.png)

### 2. Match Score & Skills Analysis
![Results Screen](screenshots/screenshot2.png)

### 3. AI-Powered Suggestions
![Suggestions Screen](screenshots/screenshot3.png)

---

## ✨ Features

- 📄 **PDF Upload** — Upload your CV as a PDF (max 5MB). Text is extracted entirely in the browser — no server needed
- 🔍 **File Validation** — Rejects non-PDF files, oversized files, and scanned/image-only PDFs with clear error messages
- 💼 **Job Description Input** — Paste any job description into the text area
- 🎯 **AI Match Score** — Get a 0–100% match score powered by Gemini AI
- ✅ **Matching Skills** — See which skills from the job description you already have
- ❌ **Missing Skills** — See which required/preferred skills are absent from your resume
- 💡 **AI Suggestions** — Get 4 specific, actionable suggestions to improve your resume for that role
- 🔄 **Duplicate Request Prevention** — Uses a `useRef` lock to prevent double submissions
- 💾 **Response Caching** — Same resume + job description combo won't re-call the API
- ⚡ **Retry on Rate Limit** — Automatically retries up to 3 times with exponential backoff if Gemini returns a 429 error

---

## 🛠 Tech Stack

| Tool | Purpose |
|------|---------|
| React 19 + Vite | Frontend UI and fast development/build tooling |
| PDF.js (`pdfjs-dist`) | Extracts text from PDF resumes — runs entirely in the browser |
| Google Gemini API (`gemini-2.5-flash-lite`) | AI analysis: match scoring, skill comparison, suggestions |
| CSS (App.css) | Custom dark theme with no external UI library |

---

## 📂 Project Structure

```
src/
├── App.jsx                 # Root component — manages all state and triggers analysis
├── App.css                 # All styles (custom dark theme)
├── components/
│   ├── FileUpload.jsx      # PDF upload, validation, and text extraction via PDF.js
│   ├── JobDescription.jsx  # Controlled textarea for job description input
│   ├── AnalyzeButton.jsx   # Button with loading and disabled states
│   └── Results.jsx         # Displays match score, skills, and suggestions
├── utils/
│   └── gemini.js           # Gemini API call, retry logic, caching, error handling, response sanitization
└── main.jsx                # App entry point
```

---

## ⚙️ How It Works

```
1. User uploads a PDF resume
         ↓
2. PDF.js reads every page and extracts all text (runs in the browser, no backend)
         ↓
3. User pastes a job description
         ↓
4. Both texts are sent to Gemini AI with a structured prompt
         ↓
5. Gemini returns a JSON object with score, matched skills, missing skills, and suggestions
         ↓
6. React renders the results in the UI
```

The Gemini prompt instructs the model to return **only** a JSON object — no markdown, no extra text. The response is then cleaned, parsed, and sanitized before display.

---

## 🔁 Error Handling

The app handles these error cases gracefully with user-friendly messages:

- Non-PDF file uploaded
- PDF file over 5MB
- PDF with no extractable text (scanned image)
- Corrupted or password-protected PDF
- Invalid Gemini API key
- Gemini quota exceeded (retries 3× with backoff)
- Gemini safety filter block
- Network failure
- Unparseable API response

---

## 🚀 Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/THULANI003/ai-resume-analyzer.git
cd ai-resume-analyzer
```

### 2. Install dependencies

```bash
npm install
```

### 3. Get a free Gemini API key

Go to [Google AI Studio](https://aistudio.google.com/app/apikey), sign in, and create an API key. It's free — no credit card needed.

### 4. Set up your environment file

Create a `.env` file in the project root:

```
VITE_GEMINI_API_KEY=your_api_key_here
```

> A `.env.example` file is included in the repo showing which variables are required.

### 5. Run the app

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 🔒 Security Note

The API key is stored in `.env`, which is listed in `.gitignore` and never pushed to GitHub. Vite exposes `VITE_` prefixed variables to the browser bundle, so the key is readable in DevTools.

> **For production:** API calls should be moved to a backend server (e.g. Node.js/Express) so the key never reaches the browser.

---

## 🔮 Future Improvements

- Drag and drop file upload
- Support comparing one resume against multiple job descriptions
- Export the analysis as a downloadable PDF report
- Backend API layer to keep the Gemini key fully private
- Dark/light theme toggle

---

## 👨‍💻 Author

Built as a standout AI-powered internship portfolio project.