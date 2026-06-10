# SmartPrep AI – Interview Preparation Assistant

An AI-powered full-stack MERN application that helps users prepare for interviews by generating personalized questions, sample answers, and real-time feedback based on their resume and target job description.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios, React Hot Toast |
| Backend | Node.js, Express.js, MVC architecture |
| Database | MongoDB Atlas |
| Auth | JWT + bcrypt |
| AI | Google Gemini API (`gemini-1.5-flash`) |
| File Processing | Multer + pdf-parse |

## Project Structure

```
smartprep-ai/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Layout, cards, spinners
│   │   ├── context/        # AuthContext
│   │   ├── pages/          # All app pages
│   │   └── services/       # API client
│   └── package.json
├── server/                 # Express API
│   ├── server.js
│   └── src/
│       ├── config/         # MongoDB connection
│       ├── controllers/
│       ├── middleware/     # JWT, upload, errors
│       ├── models/         # User, Resume, JobDescription, InterviewSession
│       ├── routes/
│       └── services/       # Gemini AI integration
└── README.md
```

## Features

### Authentication
- Register / Login with JWT
- Protected dashboard routes (frontend & backend)
- Persistent sessions via localStorage

### Resume Management
- Upload PDF resume (text extraction via pdf-parse)
- Paste resume text manually
- Store resume in MongoDB

### Job Descriptions
- Create, list, and delete job descriptions
- Link descriptions to AI question generation

### AI Interview Generator
- **10 HR Questions**
- **10 Technical Questions**
- **5 Behavioral Questions**
- **5 Project-based Questions**
- Category filters and card-based UI
- Generate ideal sample answers for all questions

### Mock Interview
- One question at a time
- Submit answer for AI evaluation
- Score out of 10
- Strengths, weaknesses, improved answer, and feedback

### History
- View all interview sessions
- Questions, answers, scores, and feedback
- Delete sessions

## MongoDB Collections

| Collection | Fields |
|------------|--------|
| **Users** | name, email, password (hashed) |
| **Resumes** | userId, resumeText, fileName, uploadedAt |
| **JobDescriptions** | userId, title, description, createdAt |
| **InterviewSessions** | userId, jobDescriptionId, questions, answers, averageScore, feedback, sessionType, createdAt |

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user (protected) |

### Resume
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/resume/upload` | Upload PDF resume |
| POST | `/api/resume/save` | Save pasted resume text |
| GET | `/api/resume/` | Get user's resume |

### Jobs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/jobs` | List job descriptions |
| POST | `/api/jobs` | Create job description |
| GET | `/api/jobs/:id` | Get one job |
| DELETE | `/api/jobs/:id` | Delete job |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/generate-questions` | Generate 30 questions |
| POST | `/api/ai/generate-answers` | Generate sample answers |
| POST | `/api/ai/evaluate-answer` | Evaluate mock answer |

### Sessions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sessions` | List all sessions |
| GET | `/api/sessions/:id` | Get session details |
| DELETE | `/api/sessions/:id` | Delete session |

## Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- Google AI Studio API key ([Get Gemini API key](https://aistudio.google.com/apikey))

### 1. Clone & Install

```bash
cd smartprep-ai/server
npm install

cd ../client
npm install
```

### 2. Backend Environment

Copy `server/.env.example` to `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/smartprep?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
JWT_EXPIRE=7d
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:5173
```

### 3. Frontend Environment

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Run Development Servers

**Terminal 1 – Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 – Frontend:**
```bash
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Production Build

```bash
# Frontend
cd client
npm run build

# Backend
cd server
NODE_ENV=production npm start
```

Serve `client/dist` via Nginx or host on Vercel/Netlify. Point `VITE_API_URL` to your deployed API.

## Usage Flow

1. **Register** or **Login**
2. **Upload resume** (PDF or paste text)
3. **Add job description** from the target posting
4. **Generate questions** on the AI Questions page
5. Optionally **generate sample answers**
6. Practice on **Mock Interview** — submit answers for scoring
7. Review progress on **History**

## Security Notes

- Passwords hashed with bcrypt (12 rounds)
- JWT-protected routes on all sensitive endpoints
- Helmet + CORS + rate limiting (200 req/15min general, 10 req/min for AI)
- PDF upload limited to 5MB
- Never commit `.env` files

## License

MIT — free for portfolio and learning use.
