# RecruitAI – AI-Powered Recruitment Intelligence Platform

RecruitAI is a full-stack AI-powered recruitment platform that streamlines the hiring process by enabling recruiters to create job postings, upload resumes, analyze candidates using AI, and perform semantic candidate search through resume embeddings.

The platform combines modern web technologies with AI-driven resume analysis to help recruiters identify the most suitable candidates efficiently.

---

## Features

### Authentication
- Secure JWT-based authentication
- Recruiter registration and login
- Protected API routes

### Job Management
- Create and manage job postings
- Define job descriptions and required skills
- View all active job listings

### Resume Management
- Upload PDF resumes
- Automatic text extraction
- Resume storage and management

### AI Resume Analysis
- AI-powered resume evaluation using Gemini
- Match score generation
- Skill gap analysis
- Candidate strengths and weaknesses
- AI-generated interview questions
- Hiring recommendation

### Semantic Candidate Search
- Resume embeddings generated during analysis
- Embeddings stored in PostgreSQL
- Cosine similarity-based candidate ranking
- Intelligent resume retrieval beyond keyword matching

### Recruiter Dashboard
- Candidate management
- Resume analysis history
- Search candidates
- Job-wise candidate tracking

---

# Tech Stack

## Frontend

- React.js
- React Router
- Material UI
- Axios

## Backend

- Node.js
- Express.js
- Sequelize ORM
- PostgreSQL
- JWT Authentication
- Multer
- pdf-parse

## AI

- Google Gemini API
- Resume Embeddings
- Cosine Similarity Search

---

# System Architecture

```
                React Frontend
                       │
                       ▼
               Express REST API
                       │
        ┌──────────────┼──────────────┐
        │              │              │
 PostgreSQL      Gemini AI      PDF Parser
        │              │
        │              ▼
        │      Resume Analysis
        │
        ▼
 Resume Embeddings
        │
        ▼
Cosine Similarity Search
```

---

# Project Structure

```
RecruitAI
│
├── frontend
│   ├── src
│   │   ├── components
│   │   ├── pages
│   │   ├── layouts
│   │   ├── routes
│   │   ├── services
│   │   └── context
│
├── backend
│   ├── config
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── services
│   └── uploads
```

---

# Installation

## Clone Repository

```bash
git clone https://github.com/PrithviSingh17/AI-resume-screening-platform.git
```

---

## Backend

```bash
cd backend
npm install
npm run dev
```

Create a `.env` file:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=your_database
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_secret

GEMINI_API_KEY=your_api_key
```

---

## Frontend

```bash
cd frontend
npm install
npm run dev
```

---

# Workflow

```
Recruiter Login
        │
        ▼
Create Job
        │
        ▼
Upload Resume
        │
        ▼
Extract PDF Text
        │
        ▼
Gemini AI Analysis
        │
        ▼
Generate Embeddings
        │
        ▼
Store Results in PostgreSQL
        │
        ▼
Candidate Dashboard
        │
        ▼
Semantic Candidate Search
```

---

# Semantic Search

RecruitAI performs semantic search using resume embeddings rather than relying solely on keyword matching.

Workflow:

```
Recruiter Query
        │
        ▼
Generate Query Embedding
        │
        ▼
Cosine Similarity
        │
        ▼
Rank Candidates
        │
        ▼
Return Best Matches
```

This enables recruiters to discover relevant candidates even when resumes use different wording than the search query.

---

# Future Enhancements

- AWS S3 for resume storage
- AWS Lambda for asynchronous resume processing
- CloudWatch monitoring
- Resume comparison
- Advanced recruiter analytics
- Semantic filtering with structured resume metadata

---

# Author

**Prithvi Singh**

GitHub: https://github.com/PrithviSingh17

---
