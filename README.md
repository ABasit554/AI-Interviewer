# AI Interviewer 🤖💼

> **Hiring shouldn't feel like a transaction.**  
> *A full-stack intelligent recruitment platform that conducts life-like video interviews and provides actionable insights.*

![Candidate Interview](assets/CandidateProfile.png)

## What is this?

This isn't just another form-filler. **AI Interviewer** uses an agentic AI named **Maya** to conduct live, conversational video interviews with candidates. It removes the scheduling headaches and initial screening fatigue, giving every candidate a fair, consistent, and engaging 15-minute chat, while giving recruiters the data they actually need.

---

## 🧠 The Candidate Experience

I wanted the interview to feel **real**, not robotic.

*   **Human-First Design**: No subtitles, no distractions. Just a conversation.
*   **Meet Maya**: She introduces herself, sets the context, and guides the candidate through a structured interview.
*   **Natural Pacing**: I tuned her voice to a 0.95 rate—deliberate, clear, and professional. She thinks before she speaks, but not too long.

![Interview In Progress](assets/Interview.png)

---

## 📊 The Admin Suite

While candidates chat with Maya, the system is busy working for you. The admin dashboard is where the hiring decisions happen.

*   **Automated Scoring**: Every answer is transcribed and evaluated against the job description in real-time, generating a 0-100% suitability score.
*   **Pipeline Visibility**: Track your funnel from "Invited" to "Hired" at a glance.
*   **Data-Driven Decisions**: See monthly recruitment velocity and drop-off rates instantly.

![Admin Dashboard](assets/Dashboard.png)
![Login](assets/Login.png)

---

## 🛠️ Built With

*   **Frontend**: React.js + Vanilla CSS Modules (for that clean, polished feel).
*   **Backend**: FastAPI (Python) — serving high-performance async endpoints.
*   **AI Engine**: LangGraph — orchestrating Maya's memory, state, and conversation logic.
*   **Database**: PostgreSQL + SQLAlchemy — keeping data structured and secure.
*   **Speech**: Browser-native Speech-to-Text & Text-to-Speech (paying attention to specific voice profiles).

## 🔐 Security & Privacy

Recruitment data is sensitive, so I built guardrails from day one:

*   **JWT Authentication**: All admin routes are protected.
*   **Tenant Isolation**: Recruiters only see the candidates and jobs they own.
*   **Auto-Logout**: Sessions expire after 15 minutes of inactivity to prevent unauthorized access.

## 🚀 Running It Locally

1.  **Clone the repo**
    ```bash
    git clone https://github.com/yourusername/AI-Interviewer.git
    ```

2.  **Backend Setup**
    ```bash
    cd backend
    python -m venv venv
    source venv/bin/activate  # or venv\Scripts\activate on Windows
    pip install -r requirements.txt
    uvicorn app.main:app --reload
    ```

3.  **Frontend Setup**
    ```bash
    cd frontend
    npm install
    npm run dev
    ```

4.  **Environment**
    Create a `.env` file in both `backend` and `frontend` folders (see `.env.example`).

---

*Built with ❤️ by BASIT*