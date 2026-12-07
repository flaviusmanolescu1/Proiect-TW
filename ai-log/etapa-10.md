# Stage 6: AI log

## Tools
- Gemini / ChatGPT

## Conversations
- Setting up a MariaDB 11.4 container with Docker Compose and environment files, designing the relational schema (users, categorii, tranzactii), connecting the Express backend via mysql2 connection pooling, rewriting REST endpoints with parameterized SQL queries and LEFT JOIN, and updating the React frontend for category selection and detail-page editing.

## Key requests

### 1. Docker Compose & Relational Database Schema
- **Asked:** How to run MariaDB 11.4 in Docker with persistent storage, automatic schema initialization, and proper foreign key constraints for StudentFinance.
- **Got:** Created docker-compose.yml with a healthcheck and named volume db_data, configured root and backend .env.example / .env files, and wrote database/schema.sql (utf8mb4) defining users, categorii, and tranzactii (ON DELETE CASCADE on user_id, ON DELETE SET NULL on categorie_id, ENUM('cheltuiala', 'decont', 'venit'), and BOOLEAN achitat).

### 2. Backend Connection Pool & Parameterized SQL Queries
- **Asked:** How to connect Express to MariaDB safely without SQL injection and return category names alongside transactions.
- **Got:** Configured mysql2/promise in backend/src/db.js, verified database connectivity at startup in server.js, rewrote routes/tranzactii.js using ? placeholders and LEFT JOIN categorii (mapping achitat from 0/1 to boolean), added routes/categorii.js, validated categorie_id in validation.js, and handled ER_NO_REFERENCED_ROW_2 as HTTP 400 in app.js.

### 3. Reusable Form & Full CRUD in the React UI
- **Asked:** How to reuse TranzactieForm for both adding and editing transactions, display categories on cards, and support editing/deleting on the detail page.
- **Got:** Added fetchCategorii() to api.js, updated TranzactieForm.jsx to accept initial, categorii, onSubmit, and arataStatus props, displayed categorie_nume badges in TranzactieCard.jsx, fetched transactions and categories in parallel via Promise.all in TranzactiiPage.jsx, and added edit/delete modes in TranzactieDetaliuPage.jsx.