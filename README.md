# ARISE - Solo Leveling Themed AI Companion

A production-ready mobile app combining Solo Leveling aesthetics with AI-powered personal assistant features. Built with Flutter (frontend) and Node.js (backend), featuring Groq API for intelligent responses.

## Project Overview

ARISE is a gamified personal assistant app that transforms your daily productivity into an RPG-like experience. Complete quests, level up your rank, get AI-generated workout/diet plans, and chat with an intelligent assistant.

### Features
- **Rank System**: Level up from E to SS rank as you complete quests
- **AI Assistant**: Chat with an intelligent assistant powered by Groq API (Llama 3.3)
- **Quest System**: Daily and custom quests with XP rewards
- **Health Tracking**: Workout plans, diet plans, weight, water, and sleep tracking
- **Study Timer**: Pomodoro-style study sessions with statistics
- **App Usage Monitoring**: Track and limit distracting app usage with punishments
- **Voice Input/Output**: Text-to-speech and speech-to-text capabilities

## Tech Stack

- **Frontend**: Flutter 3.19+ (Dart)
- **Backend**: Node.js 20+ (Express)
- **Database**: PostgreSQL 14+
- **Cache**: Redis/Memurai
- **AI**: Groq API (Llama 3.3 70B)

## Quick Setup

### Prerequisites
- Node.js 20+
- Flutter 3.19+
- PostgreSQL 14+
- Redis/Memurai

### Backend Setup
```bash
cd arise-backend
npm install
cp .env.example .env
# Edit .env with your credentials (see .env.example)
npm run migrate
npm run dev
```

### Flutter Setup
```bash
cd arise-flutter
flutter pub get
flutter run
```

## Building APK

```bash
cd arise-flutter
flutter build apk --debug   # Debug APK
flutter build apk --release # Release APK
```

## Environment Variables

Create `arise-backend/.env`:
```env
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/arise_db

# Redis
REDIS_URL=redis://localhost:6379

# JWT Secrets
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret

# Groq API (get free key at console.groq.com)
GROQ_API_KEY=gsk_xxx

# Optional: Firebase for push notifications
FCM_SERVER_KEY=your_fcm_key
```

## What to Do After Downloading

1. **Setup Backend**:
   - Install Node.js dependencies: `npm install`
   - Configure `.env` file with your database, Redis, and Groq API keys
   - Run migrations: `npm run migrate`
   - Start server: `npm run dev`

2. **Setup Database**:
   - Install PostgreSQL and create a database named `arise_db`
   - Install Redis or Memurai (for Windows)

3. **Setup Flutter**:
   - Install Flutter SDK
   - Run `flutter pub get`
   - Update API URL in `lib/config/api_config.dart` if needed
   - Run on emulator: `flutter run`
   - Or build APK: `flutter build apk --debug`

4. **Get Groq API Key**:
   - Sign up at [console.groq.com](https://console.groq.com)
   - Create API key (free tier: 1000 requests/day)

## Project Structure

```
arise/
├── arise-backend/        # Node.js API server
│   └── src/
│       ├── config/       # Database, environment config
│       ├── controllers/ # Route handlers
│       ├── middleware/   # Auth & error handling
│       ├── models/      # Database schema
│       ├── routes/     # API routes
│       ├── services/   # Business logic (FCM, Groq)
│       └── index.js   # Entry point
│
├── arise-flutter/       # Flutter mobile app
│   ├── lib/
│   │   ├── config/     # Theme & API config
│   │   ├── models/     # Data models
│   │   ├── providers/  # Riverpod state management
│   │   ├── screens/    # UI screens
│   │   ├── services/   # API client services
│   │   └── main.dart  # Entry point
│   └── android/        # Native Android code
│
├── README.md            # This file
└── .gitignore
```

## API Endpoints

| Service | Endpoints |
|---------|-----------|
| Auth | `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh` |
| User | `/api/user/profile`, `/api/user/rank`, `/api/user/xp` |
| Quests | `/api/quests/daily`, `/api/quests/complete/:id` |
| Health | `/api/health/log`, `/api/health/stats` |
| Study | `/api/study/session`, `/api/study/stats` |
| Assistant | `/api/assistant/chat`, `/api/assistant/briefing` |

## Tech Details

- **Security**: JWT auth with refresh tokens, bcrypt (cost 12), parameterized SQL queries
- **Rate Limiting**: 100 requests/15min
- **Caching**: Redis for AI responses (24h TTL)
- **Voice**: On-device TTS/STT (no external API needed)

## License

This project is for educational purposes. Solo Leveling content belongs to its respective owners.