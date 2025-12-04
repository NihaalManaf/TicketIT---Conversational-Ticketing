# TicketIT 🎫

A modern event ticketing platform that enables organizers to create events, configure pricing, and sell tickets through Telegram bots. Built with FastAPI and React.

## 🎯 Overview

TicketIT is a full-stack application that simplifies event ticket sales. Organizers can:
- Create and manage events
- Configure multiple ticket types with custom pricing
- Connect Telegram bots for ticket sales
- Automatically generate JPG tickets with QR codes
- Deliver tickets directly to customers via Telegram

## ✨ Features

### For Organizers
- **User Authentication**: Secure JWT-based login and registration
- **Event Management**: Create, edit, and delete events with detailed information
- **Pricing Configuration**: Set up multiple ticket types with custom prices and quantities
- **Telegram Bot Integration**: Connect your Telegram bot for automated ticket sales
- **Dashboard**: Clean, intuitive interface with collapsible sidebar navigation

### Technical Features
- **RESTful API**: FastAPI backend with automatic OpenAPI documentation
- **PostgreSQL Database**: Robust data storage with SQLAlchemy ORM
- **Real-time Updates**: Webhook-based Telegram integration
- **Responsive Design**: Modern UI that works on all devices
- **Secure**: Password hashing, JWT tokens, and CORS protection

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **PostgreSQL** - Relational database (Neon)
- **SQLAlchemy** - ORM for database operations
- **Pydantic** - Data validation and settings management
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing
- **python-telegram-bot** - Telegram Bot API integration
- **httpx/requests** - HTTP client for external APIs

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **CSS3** - Modern styling
- **Fetch API** - HTTP requests

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Python 3.9+**
- **Node.js 18+** and npm
- **PostgreSQL** (or Neon account)
- **Telegram Bot Token** (from [@BotFather](https://t.me/BotFather))

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd "TicketIT 2"
```

### 2. Backend Setup

#### Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

#### Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Database
DATABASE_URL=postgresql://user:password@host:port/database

# Security
SECRET_KEY=your-secret-key-here-generate-a-strong-random-string
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# API
API_V1_PREFIX=/api/v1

# Telegram Webhook
BASE_URL=http://localhost:8000
```

**Important**: 
- Generate a strong `SECRET_KEY` (you can use: `python -c "import secrets; print(secrets.token_urlsafe(32))"`)
- Update `DATABASE_URL` with your PostgreSQL connection string
- For production, set `BASE_URL` to your public domain

#### Initialize Database

```bash
python init_db.py
```

This will create all necessary tables in your database.

#### Run the Backend

```bash
python run.py
```

Or with uvicorn directly:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:
- **API**: http://localhost:8000
- **Swagger Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### 3. Frontend Setup

#### Install Dependencies

```bash
cd frontend
npm install
```

#### Environment Variables

Create a `.env` file in the `frontend/` directory (optional):

```env
VITE_API_URL=http://localhost:8000/api/v1
```

#### Run the Frontend

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## 📁 Project Structure

```
TicketIT 2/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   │       ├── endpoints/
│   │   │       │   ├── auth.py          # Authentication endpoints
│   │   │       │   ├── events.py        # Event CRUD operations
│   │   │       │   ├── pricing.py        # Pricing configuration
│   │   │       │   └── telegram.py      # Telegram bot integration
│   │   │       └── api.py               # API router
│   │   ├── core/
│   │   │   ├── config.py                # Application settings
│   │   │   ├── database.py              # Database connection
│   │   │   └── security.py             # JWT & password hashing
│   │   ├── models/
│   │   │   ├── organiser.py             # Organiser model
│   │   │   ├── event.py                 # Event model
│   │   │   ├── payment.py               # Payment model
│   │   │   ├── ticket.py                # Ticket model
│   │   │   ├── conversation_history.py  # Telegram conversation logs
│   │   │   └── user_context.py          # User conversation state
│   │   ├── schemas/
│   │   │   ├── auth.py                   # Auth schemas
│   │   │   ├── event.py                 # Event schemas
│   │   │   ├── pricing.py               # Pricing schemas
│   │   │   └── telegram.py              # Telegram schemas
│   │   ├── services/
│   │   │   ├── telegram_service.py      # Async Telegram API client
│   │   │   └── telegram_service_sync.py # Sync Telegram API client
│   │   └── main.py                      # FastAPI application
│   ├── init_db.py                        # Database initialization
│   ├── requirements.txt                   # Python dependencies
│   └── run.py                             # Development server runner
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx            # Main dashboard
│   │   │   ├── Events.jsx               # Event management
│   │   │   ├── EventDetails.jsx        # Event details view
│   │   │   ├── EventForm.jsx            # Event creation/editing
│   │   │   ├── PricingForm.jsx          # Pricing configuration
│   │   │   ├── Login.jsx                # Login page
│   │   │   └── Register.jsx             # Registration page
│   │   ├── context/
│   │   │   └── AuthContext.jsx          # Authentication context
│   │   ├── services/
│   │   │   └── api.js                    # API client
│   │   ├── App.jsx                       # Root component
│   │   └── main.jsx                      # Entry point
│   ├── package.json
│   └── vite.config.js
│
└── Documentation/
    ├── DatabaseSchema                    # Database schema documentation
    ├── RESTApiContract                   # API specification
    └── TelegramBotContract               # Telegram bot flow
```

## 🔌 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register a new organizer
- `POST /api/v1/auth/login/json` - Login (returns JWT token)
- `GET /api/v1/auth/me` - Get current user info (protected)

### Events
- `GET /api/v1/events` - Get organizer's event
- `POST /api/v1/events` - Create new event
- `GET /api/v1/events/{event_id}` - Get event details
- `PUT /api/v1/events/{event_id}` - Update event
- `DELETE /api/v1/events/{event_id}` - Delete event

### Pricing
- `GET /api/v1/events/{event_id}/pricing` - Get pricing configuration
- `PUT /api/v1/events/{event_id}/pricing` - Update pricing configuration

### Telegram
- `POST /api/v1/telegram/configure` - Configure bot token
- `GET /api/v1/telegram/info` - Get bot information
- `POST /api/v1/telegram/webhook/{organiser_id}` - Telegram webhook endpoint

Full API documentation available at `/docs` when the backend is running.

## 🎮 Usage

### 1. Register an Account

1. Navigate to the registration page
2. Enter your email, password, and company name
3. Click "Register"

### 2. Create an Event

1. Go to the Events tab
2. Click "Create Event"
3. Fill in event details:
   - Title (required)
   - Description (required)
   - Start time (required)
   - End time (optional, must be after start time)
   - Venue name (required)
   - Location (optional)
4. Click "Create Event"

### 3. Configure Pricing

1. In the event details, scroll to "Pricing Configuration"
2. Click "Configure Pricing"
3. Add ticket types:
   - Name (e.g., "General Admission")
   - Price (in dollars)
   - Description (optional)
   - Quantity available (optional)
4. Click "Save Pricing"

### 4. Connect Telegram Bot

1. In the "Next Steps" section, click "Configure Bot"
2. Get your bot token from [@BotFather](https://t.me/BotFather):
   - Send `/newbot` to @BotFather
   - Follow the instructions
   - Copy the bot token
3. Paste the token and click "Connect Bot"
4. The webhook will be automatically configured

### 5. Share Your Event

1. Once the bot is connected, you'll see a shareable link
2. Copy the link (e.g., `https://t.me/your_bot_username`)
3. Share it with your attendees
4. Attendees can start purchasing tickets by messaging your bot

## 🔒 Security

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- CORS protection configured
- SQL injection protection via SQLAlchemy ORM
- Environment variables for sensitive data

## 🐛 Troubleshooting

### Backend Issues

**Database connection errors:**
- Verify `DATABASE_URL` in `.env` is correct
- Ensure PostgreSQL is running
- Check database credentials

**CORS errors:**
- Update `CORS_ORIGINS` in backend `.env` to include your frontend URL
- Restart the backend server

**Telegram bot errors:**
- Verify bot token is correct
- Ensure `BASE_URL` is set correctly (must be publicly accessible for webhooks)
- Check backend logs for detailed error messages

### Frontend Issues

**API connection errors:**
- Verify backend is running on port 8000
- Check `VITE_API_URL` in frontend `.env`
- Check browser console for CORS errors

**State not persisting:**
- Clear browser cache and localStorage
- Check that JWT token is being stored correctly

## 🚧 Development

### Backend Development

The backend uses auto-reload. Changes to Python files will automatically restart the server.

```bash
cd backend
python run.py
```

### Frontend Development

Vite provides hot module replacement (HMR) for instant updates.

```bash
cd frontend
npm run dev
```

### Database Migrations

For schema changes, update the models and run:

```bash
python init_db.py
```

**Note**: This script drops and recreates tables. Use with caution in production!

## 📝 Environment Variables Reference

### Backend (.env)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Yes | - |
| `SECRET_KEY` | JWT secret key | Yes | - |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiration time | No | 30 |
| `CORS_ORIGINS` | Comma-separated list of allowed origins | No | `http://localhost:5173` |
| `API_V1_PREFIX` | API prefix | No | `/api/v1` |
| `BASE_URL` | Public URL for webhooks | Yes (for Telegram) | - |

### Frontend (.env)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `VITE_API_URL` | Backend API URL | No | `http://localhost:8000/api/v1` |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is private and proprietary.

## 🙏 Acknowledgments

- FastAPI for the excellent web framework
- React team for the amazing UI library
- Telegram for the Bot API
- All contributors and users

## 📞 Support

For issues and questions:
- Check the documentation in `/Documentation`
- Review API docs at `/docs` when backend is running
- Check backend logs for detailed error messages

---

**Built with ❤️ for event organizers everywhere**

