# TicketIT Backend

FastAPI backend for the TicketIT event ticketing platform.

## Features

- JWT-based authentication for organisers
- PostgreSQL database with SQLAlchemy ORM
- RESTful API endpoints
- CORS support
- Automatic API documentation (Swagger/ReDoc)

## Setup

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Update the following variables:
- `DATABASE_URL`: PostgreSQL connection string
- `SECRET_KEY`: Secret key for JWT tokens (generate a strong random string)
- `ACCESS_TOKEN_EXPIRE_MINUTES`: Token expiration time (default: 30)

### 3. Database Setup

Make sure PostgreSQL is running and create the database:

```sql
CREATE DATABASE ticketit;
```

Run Alembic migrations (once migrations are created):

```bash
alembic upgrade head
```

### 4. Run the Server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:
- API: http://localhost:8000
- Swagger Docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API Endpoints

### Authentication

- `POST /api/v1/auth/register` - Register a new organiser
- `POST /api/v1/auth/login` - Login (OAuth2 form data)
- `POST /api/v1/auth/login/json` - Login (JSON body)
- `GET /api/v1/auth/me` - Get current organiser info (protected)

### Example Usage

#### Register
```bash
curl -X POST "http://localhost:8000/api/v1/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "organiser@example.com",
    "password": "securepassword",
    "company_name": "My Events Co"
  }'
```

#### Login
```bash
curl -X POST "http://localhost:8000/api/v1/auth/login/json" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "organiser@example.com",
    "password": "securepassword"
  }'
```

#### Get Current User (Protected)
```bash
curl -X GET "http://localhost:8000/api/v1/auth/me" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Project Structure

```
backend/
├── app/
│   ├── api/
│   │   └── v1/
│   │       ├── endpoints/
│   │       │   └── auth.py
│   │       └── api.py
│   ├── core/
│   │   ├── config.py
│   │   ├── database.py
│   │   └── security.py
│   ├── models/
│   │   ├── organiser.py
│   │   ├── user.py
│   │   ├── event.py
│   │   ├── payment.py
│   │   ├── ticket.py
│   │   └── ticket_job.py
│   ├── schemas/
│   │   ├── auth.py
│   │   └── organiser.py
│   └── main.py
├── requirements.txt
└── .env.example
```

## Development

The server runs with auto-reload enabled. Any changes to the code will automatically restart the server.

