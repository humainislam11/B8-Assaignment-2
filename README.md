🚀 B8-Assignment-2 (EventHive API)

A modular backend REST API built with Node.js, Express.js (v5), TypeScript, and PostgreSQL (NeonDB with pg Pool).

🔗 Links

Live URL: https://b8-assignment-2.vercel.app/

GitHub Repo: https://github.com/humainislam11/B8-Assaignment-2

Interview Video: https://drive.google.com/drive/folders/1tI61U4rLb5huyr3mqNIVxXF3ryw6K3-g

🛠️ Tech Stack

Runtime & Language: Node.js, Express 5.x, TypeScript (strict: true)

Database: PostgreSQL (NeonDB), pg Pool, Parameterized SQL ($1, $2)

Auth & Security: JWT (jsonwebtoken), bcryptjs

## ⚙️ Local Setup
1. Create a project folder and navigate into it:
   ```bash
   mkdir B8-Assignment-2
   cd B8-Assignment-2

   npm init -y
   npm install express pg dotenv jsonwebtoken bcryptjs
   npm install -D typescript tsx @types/node @types/express @types/pg @types/jsonwebtoken @types/bcryptjs
   
Create .env with PORT, DATABASE_URL (NeonDB connection string), JWT_SECRET, JWT_EXPIRES_IN

npm run dev

🌐 API Endpoints (10)

◆ Authentication Module

POST /api/v1/auth/signup — Register user (attendee / organizer) → 201

POST /api/v1/auth/login — Login & get JWT token → 200

◆ Events Module

POST /api/v1/events — Create event (organizer only) → 201

GET /api/v1/events — Get all events  → 200

GET /api/v1/events/:id — Get single event with organizer info → 200

PATCH /api/v1/events/:id — Update event & recalculate seats (owner) → 200

DELETE /api/v1/events/:id — Delete event if no confirmed bookings (owner) → 200

◆ Bookings Module

POST /api/v1/bookings — Book tickets (authenticated, not own event) → 201

GET /api/v1/bookings — Get own bookings (newest first) → 200

PATCH /api/v1/bookings/:id/cancel — Cancel booking & restore seats → 200