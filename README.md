# Luma Identity

> Digital Twin Messaging Platform with Pattern-Based Draft Suggestions

Luma Identity is a web-based messaging application that learns from your communication style and suggests contextual draft replies. It observes your behavior, builds a digital twin of your communication patterns, and offers intelligent draft suggestions using pattern matching from your message history—always requiring your manual confirmation before sending.

## 🌟 Features

### Core Functionality
- **User Authentication** - Secure registration and login with JWT tokens
- **One-to-One Chats** - Real-time messaging between users
- **WebSocket Support** - Instant message delivery and updates
- **Digital Twin Draft Mode** - Pattern-based reply suggestions learned from your communication history
- **Behavioral Observation** - Tracks communication patterns to improve suggestions
- **Identity Dashboard** - View learning progress, metrics, and patterns
- **Manual Confirmation Only** - No auto-sending; you control every message

### Key Metrics Tracked
- Learning progress percentage
- Stability score
- Draft acceptance rate
- Average edit distance
- Communication patterns

## 🛠 Tech Stack

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Real-time**: Socket.IO Client
- **Forms**: React Hook Form + Zod
- **Charts**: Recharts

### Backend
- **Framework**: Flask 3.0
- **Database**: PostgreSQL with SQLAlchemy ORM
- **Authentication**: JWT (access & refresh tokens)
- **Real-time**: Flask-SocketIO
- **Migrations**: Alembic
- **Draft Generation**: Pattern-based matching (no external AI services required)

## 📋 Prerequisites

- **Node.js** 18+ and npm/pnpm
- **Python** 3.9+
- **PostgreSQL** 12+

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/goTech007/Luma-Identity.git
cd Luma-Identity
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create database
createdb identity_db

# Configure environment variables
cp .env.example .env
# Edit .env with your settings

# Run migrations
alembic upgrade head

# Start backend server
python app.py
```

Backend runs on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend/webapp

# Install dependencies
npm install
# or
pnpm install

# Configure environment variables
cp .env.local.example .env.local
# Edit .env.local with your settings

# Start development server
npm run dev
```

Frontend runs on `http://localhost:3000`

## ⚙️ Environment Variables

### Backend (.env)

```env
DATABASE_URL=postgresql://user:password@localhost/identity_db
JWT_SECRET=your-secret-key-change-in-production
APP_ORIGIN=http://localhost:3000
CORS_ORIGINS=http://localhost:3000
PORT=5000
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_WS_URL=ws://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 📁 Project Structure

```
luma-identity/
├── backend/                 # Flask backend
│   ├── app.py              # Main application entry
│   ├── config.py           # Configuration
│   ├── database.py         # Database setup
│   ├── websocket.py        # WebSocket handlers
│   ├── models/             # SQLAlchemy models
│   ├── routes/             # API endpoints
│   ├── services/           # Business logic
│   ├── middleware/         # Authentication middleware
│   ├── utils/              # Utilities
│   └── migrations/         # Alembic migrations
│
├── frontend/webapp/        # Next.js frontend
│   ├── app/               # Next.js App Router
│   │   ├── (auth)/        # Auth pages (login, register)
│   │   └── (app)/         # Protected app pages
│   ├── components/        # React components
│   │   ├── auth/          # Authentication components
│   │   ├── chat/          # Chat components
│   │   ├── identity/      # Identity dashboard
│   │   └── common/        # Shared components
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # API clients & utilities
│   ├── store/             # Zustand stores
│   ├── types/             # TypeScript definitions
│   └── providers/         # React providers
│
└── PROJECT_REQUIREMENT.md # Technical specification
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout

### Users
- `GET /api/me` - Get current user profile
- `PATCH /api/me` - Update user profile

### Chats
- `GET /api/chats` - Get user's chats
- `POST /api/chats` - Create new chat (requires participant email)
- `GET /api/chats/:id` - Get chat details
- `GET /api/chats/:id/messages` - Get chat messages

### Messages
- `POST /api/messages/send` - Send message with behavioral signals

### Digital Twin
- `POST /api/twin/draft/generate` - Generate draft reply
- `GET /api/identity/metrics` - Get identity metrics

## 🔄 WebSocket Events

### Client → Server
- `connect` - Establish connection with authentication

### Server → Client
- `message.sent` - Message successfully sent
- `message.received` - New message received
- `chat.updated` - Chat metadata updated
- `draft.generated` - New draft suggestion available

## 🎯 How It Works

1. **Register & Login** - Create an account and sign in
2. **Start Chatting** - Create one-to-one conversations with other users
3. **Behavioral Learning** - The system observes your communication style:
   - Message length and patterns
   - Response times
   - Draft acceptance/rejection
   - Edit patterns
4. **Draft Suggestions** - Receive pattern-based reply suggestions:
   - Insert: Use draft as-is
   - Edit: Modify draft before sending
   - Reject: Dismiss and type your own
5. **Continuous Improvement** - Your digital twin learns and improves with each interaction

## 🔐 Security Features

- JWT-based authentication with refresh tokens
- HTTP-only cookies for token storage
- Password hashing with bcrypt
- CORS protection
- Input validation with Zod
- Protected routes and API endpoints

## 🎨 Design Philosophy

- **Manual Confirmation Only** - No automatic actions
- **Transparent Operation** - All interactions are logged
- **User Control** - You decide what to send
- **Privacy First** - Your data stays in your database
- **Draft Mode** - AI assists, you confirm

## 📊 Identity Metrics

Track your communication evolution:

- **Learning Progress** - How much data the twin has analyzed
- **Stability Score** - Consistency of your communication style
- **Draft Acceptance Rate** - How often you use suggested drafts
- **Average Edit Distance** - How much you modify suggestions

## 🚧 Autonomy Mode

Autonomy mode (where the twin can act independently) is currently locked and requires Identity Token activation. This feature is planned for future releases.

## 📝 Development Notes

### Backend
- Files kept under 100 lines for maintainability
- Service layer pattern for business logic
- Alembic for database migrations
- Flask-SocketIO for WebSocket support

### Frontend
- Component-based architecture
- Zustand for state management
- Responsive design with Tailwind CSS
- Real-time updates via Socket.IO

## 🤝 Contributing

This is a private MVP project. For inquiries, please contact the project maintainers.

## 📄 License

Proprietary - All rights reserved

## 🐛 Troubleshooting

### Backend Issues

**Database connection errors:**
```bash
# Ensure PostgreSQL is running
# Check DATABASE_URL in .env
```

**JWT import errors:**
```bash
pip uninstall jwt PyJWT
pip install PyJWT
```

### Frontend Issues

**WebSocket connection failed:**
- Ensure backend is running on the correct port
- Check NEXT_PUBLIC_API_URL in .env.local

**Build errors:**
```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

## 📞 Support

For technical issues or questions, please refer to:
- `backend/README.md` - Backend-specific documentation
- `frontend/webapp/README.md` - Frontend-specific documentation
- `PROJECT_REQUIREMENT.md` - Complete technical specification

---

Built with ❤️ for the future of personal AI assistants

