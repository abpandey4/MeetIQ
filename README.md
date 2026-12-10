# MeetIQ — AI-Powered Meeting Platform

MeetIQ is a full-stack, AI-powered meeting platform designed to make online meetings more productive through real-time communication, meeting recordings, speech-to-text transcription, and intelligent meeting insights.

It combines video conferencing, real-time collaboration, and AI-powered analysis in one platform.

## 🌐 Live Application

- **Frontend:** https://meetiq-gray.vercel.app
- **Backend:** https://meetiq-backend-zox9.onrender.com

## ✨ Features

### Meeting Management
- Schedule and create meetings.
- Start instant meetings.
- Join meetings using meeting credentials.
- Manage meeting details and status.

### Video Conferencing
- Audio and video communication using Agora RTC.
- Microphone and camera controls.
- Remote participant management.
- Screen sharing.

### Real-Time Collaboration
- Real-time messaging using Socket.IO.
- Meeting participant events.
- Chat history and typing indicators.

### Meeting Recording
- Record meeting sessions.
- Upload and store recordings using Cloudinary.
- Retrieve recordings associated with meetings.

### AI-Powered Meeting Intelligence

- Speech-to-text transcription of meeting recordings using OpenAI Whisper.
- AI-generated meeting summaries.
- Automatic action-item generation.
- Transcript storage and retrieval.
- Transcript chunking and embedding generation.
- Semantic search across meeting transcripts.
- Ask AI questions about meeting content using Retrieval-Augmented Generation (RAG).


## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| UI | Tailwind CSS 4, shadcn, Lucide React |
| State Management | Redux Toolkit, RTK Query |
| Routing | React Router |
| Backend | Node.js, Express 5, TypeScript |
| Database | MongoDB Atlas, Mongoose |
| Caching | Redis |
| Authentication | JWT, bcrypt, HTTP-only cookies |
| Real-Time Communication | Socket.IO |
| Video Conferencing | Agora RTC SDK |
| File Storage | Cloudinary, Multer |
| AI Service | Python, FastAPI |
| Speech Recognition | OpenAI Whisper |
| Generative AI | Google Gemini |
| Embeddings | Gemini Embedding API |
| Vector Search | MongoDB Atlas Vector Search |
| Testing | Vitest, Postman |
| Code Quality | ESLint |
| Containerization | Docker, Docker Compose |
| Deployment | Vercel, Render |

## 🏗️ System Architecture

```text
                       USER
                         |
                         v
                React + TypeScript
                     (Vercel)
                         |
                  REST API / Socket.IO
                         |
                         v
                 Node.js + Express
                     (Render)
                         |
             +-----------+-----------+
             |           |           |
             v           v           v
          MongoDB      Redis      Cloudinary
           Atlas       Upstash    File Storage
             |
             v
       Meeting Data
       Transcripts
       Transcript Chunks


        NODE.JS BACKEND
               |
         AI_SERVICE_URL
               |
               v
       Cloudflare Tunnel
               |
               v
         Python FastAPI
       (Local Port 9000)
               |
         +-----+-----+
         |           |
         v           v
       Whisper     Gemini
         |           |
         v           v
   Transcription  AI Processing
                     |
                     v
                 Embeddings
                     |
                     v
             MongoDB Vector Search
                     |
                     v
                  RAG Answers
```

## 🧠 AI Processing Workflow

1. Meeting recordings are uploaded and stored.
2. The backend sends audio to the Python FastAPI service.
3. OpenAI Whisper converts speech into text.
4. Transcripts are stored in MongoDB.
5. Transcript text is divided into smaller chunks.
6. Gemini generates embeddings for semantic representation.
7. Embeddings are stored in MongoDB.
8. MongoDB Atlas Vector Search retrieves relevant transcript chunks.
9. Gemini uses retrieved context to answer user questions.

## 📁 Project Structure

```text
MeetIQ/
│
├── Backend/
│   ├── ai-service/
│   │   ├── main.py
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   │
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   └── server.ts
│   │
│   ├── Dockerfile
│   └── package.json
│
├── Frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── pages/
│   │   ├── socket/
│   │   └── types/
│   │
│   ├── Dockerfile
│   └── package.json
│
├── .github/
│   └── workflows/
│
├── docker-compose.yml
└── README.md
```

## ⚙️ Local Development Setup

### Prerequisites

- Node.js
- npm
- Python
- MongoDB Atlas account
- Redis
- Agora account
- Cloudinary account
- Google Gemini API key
- Docker Desktop (optional)

### 1. Clone the Repository

```bash
git clone https://github.com/abpandey4/MeetIQ.git
cd MeetIQ
```

### 2. Backend Setup

```bash
cd Backend
npm install
```

Create a `.env` file inside the Backend directory.

Configure the required environment variables:

```env
PORT=8000
NODE_ENV=development

MONGODB_URI=

ACCESS_TOKEN_SECRET=
ACCESS_TOKEN_EXPIRY=
REFRESH_TOKEN_SECRET=
REFRESH_TOKEN_EXPIRY=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

REDIS_URL=

AGORA_APP_ID=
AGORA_APP_CERTIFICATE=

AI_SERVICE_URL=http://localhost:9000
GEMINI_API_KEY=

RESEND_API_KEY=
EMAIL_FROM=

FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend
npm install
```

Create a `.env` file inside Frontend:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

### 4. AI Service Setup

The Python FastAPI service handles speech-to-text transcription and AI-related processing.

Navigate to the Backend directory:

```powershell
cd Backend
```

Create a Python virtual environment:

```powershell
python -m venv .venv
```

Activate the virtual environment:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install AI service dependencies:

```powershell
pip install -r ai-service/requirements.txt
```

Navigate to the AI service directory:

```powershell
cd ai-service
```

Start the FastAPI server:

```powershell
python -m uvicorn main:app --host 0.0.0.0 --port 9000
```

The AI service will be available locally at:

```text
http://localhost:9000
```

The Node.js backend communicates with this service through the `AI_SERVICE_URL` environment variable.

### 5. Docker Setup

MeetIQ uses Docker Compose to run the frontend, backend, and Redis services.

From the project root directory:

```powershell
docker compose up -d --build
```

Check running containers:

```powershell
docker ps
```

Stop services:

```powershell
docker compose down
```

**Docker Prerequisites:**

- Docker Desktop must be installed and running.
- The external Docker network `meetiq-network` must exist.
- The external Redis volume configured in `docker-compose.yml` must exist.
- The Python FastAPI service must be started separately when using the local AI service configuration.

The Docker Compose configuration connects the backend to FastAPI using:

```env
AI_SERVICE_URL=http://host.docker.internal:9000
```

## 🚀 Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Redis | Upstash |
| AI Service | Local FastAPI exposed through Cloudflare Quick Tunnel |
| File Storage | Cloudinary |

### AI Service Hosting Note

The current Whisper AI service runs locally using Python FastAPI and is exposed publicly through a Cloudflare Quick Tunnel.

The following must remain active for AI processing:

- The computer hosting the AI service.
- The FastAPI server running on port 9000.
- The Cloudflare Quick Tunnel.

The temporary Cloudflare URL may change when the tunnel is restarted. If it changes, the `AI_SERVICE_URL` environment variable on Render must be updated.

Dedicated cloud hosting for the AI service is planned as a future improvement.

## 🧪 Testing and CI/CD

MeetIQ uses Vitest for backend unit testing and ESLint for frontend code quality.

The GitHub Actions workflow includes automated checks for:
- Frontend linting and build.
- Backend TypeScript build.
- Backend tests.
- Dependency security audits.
- Docker build validation.

## 🔐 Security

- JWT-based authentication.
- HTTP-only authentication cookies.
- Password hashing using bcrypt.
- Environment-based secret management.
- CORS configuration.
- Dependency security auditing.

Never commit `.env` files, API keys, credentials, or private certificates.

## 🔮 Future Improvements

- Dedicated cloud hosting for the Whisper AI service.
- Enhanced live transcription capabilities.
- Additional AI-powered meeting insights.
- Further scalability and performance improvements.

## 👨‍💻 Author

**Abhishek Pandey**

Full-Stack Developer | AI Integration | Backend Development

GitHub: https://github.com/abpandey4

---

*MeetIQ — Turning conversations into actionable insights.*