# Stage 6: AI log

## Tools
- Gemini / ChatGPT

## Conversations
- Implementing password hashing with bcryptjs and JWT token generation/verification with jsonwebtoken, enforcing a minimum 32-character JWT_SECRET at server startup, creating authentication routes (/auth/register, /auth/login, /auth/me), protecting /tranzactii routes with middleware and strict req.user.id ownership filtering, and building the React authentication context, private routes, and login/register pages.

## Key requests

### 1. Password Hashing & JWT Secret Configuration
- **Asked:** How to securely store user passwords and ensure the server refuses to start without a strong JWT secret.
- **Got:** bcryptjs and jsonwebtoken in backend/, generated a 48-byte random hex secret for JWT_SECRET in backend/.env (with a placeholder in backend/.env.example), added a startup check in server.js requiring JWT_SECRET.length >= 32, and updated database/schema.sql with two demo accounts (ana@studentfinance.local and bogdan@studentfinance.local) using bcrypt hashes ($2b$10$...).

### 2. Authentication Endpoints & Route Protection Middleware
- **Asked:** How to implement user registration, login, session verification, and restrict access to /tranzactii endpoints so users can only access their own records.
- **Got:** backend/src/routes/auth.js (POST /auth/register returning 201 and handling ER_DUP_ENTRY as 409, POST /auth/login returning generic 401 messages, and GET /auth/me), built requireAuth in backend/src/middleware/auth.js to verify Authorization: Bearer <token>, mounted it on /tranzactii in app.js, and replaced DEMO_USER_ID with req.user.id across all SQL queries in routes/tranzactii.js.

### 3. Frontend AuthContext, Automatic Bearer Headers & Private Routes
- **Asked:** How to manage the authenticated user state in React, automatically attach the JWT token to API requests, and redirect unauthenticated visitors to /login.
- **Got:** Updated frontend/src/api.js to persist the token in localStorage, send Authorization: Bearer <token> headers, and trigger logout on 401 responses; created AuthContext.jsx (wrapped in main.jsx) and ProtectedRoute.jsx (used in App.jsx to guard / and /tranzactii/:id while preserving state.from).