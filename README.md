# Clarix - AI Academic Assistant

An intelligent study and academic assistant platform built with React/Vite on the frontend and FastAPI, LangGraph, and Vector RAG on the backend.

## Project Structure

```
Clarix/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar/
│   │   │   │   └── Sidebar.jsx
│   │   │   ├── Chat/
│   │   │   │   ├── ChatWindow.jsx
│   │   │   └── MessageBubble.jsx
│   │   │   └── Dashboard/
│   │   │       ├── ExamWidget.jsx
│   │   │       ├── DeadlineWidget.jsx
│   │   │       └── SubjectWidget.jsx
│   │   ├── pages/
│   │   │   ├── ChatPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── UploadPage.jsx
│   │   │   └── ProfilePage.jsx
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── data/
│   │   ├── notes/
│   │   ├── syllabus/
│   │   ├── qpapers/
│   │   ├── textbooks/
│   │   ├── uploads/
│   │   ├── student_profile.json
│   │   └── deadlines.json
│   ├── vectorstore/
│   ├── routers/
│   │   ├── chat.py
│   │   ├── upload.py
│   │   ├── profile.py
│   │   └── dashboard.py
│   ├── agent/
│   │   ├── tools.py
│   │   └── graph.py
│   ├── ingest.py
│   ├── main.py
│   └── requirements.txt
│
└── README.md
```

## Getting Started

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   # Windows:
   .\venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the FastAPI development server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
