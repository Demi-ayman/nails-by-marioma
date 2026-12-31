# Nails by Marioma — Booking & Studio Management System

Clean Architecture + Domain-Driven Design (DDD) booking platform for **Nails by Marioma**, built with **.NET 10 (ASP.NET Core Web API)** and **React + TypeScript + Tailwind CSS (Arabic RTL + English LTR)**.

## Project Structure

- `backend/` — .NET 10 Clean Architecture solution:
  - `NailsByMarioma.Domain` — Pure DDD entities, value objects, enums, invariants (`User`, `WorkSlot`, `Appointment`, `PaymentInfo`, `DesignImage`).
  - `NailsByMarioma.Application` — Use cases, DTOs, repository & service interfaces.
  - `NailsByMarioma.Infrastructure` — EF Core (SQLite local dev / Supabase PostgreSQL prod), JWT Auth, BCrypt hashing, DB seeding.
  - `NailsByMarioma.API` — Thin REST controllers, middleware, CORS, OpenAPI, `Dockerfile`.
- `frontend/` — React + Vite + TypeScript + Tailwind CSS (Arabic RTL default + English toggle).

## Run Locally (Step 1)

### 1. Start the .NET Backend API (`http://localhost:5050`)
```powershell
cd backend
dotnet run --project src/NailsByMarioma.API
```

### 2. Start the React Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm run dev
```

### Local Seeded Accounts
- **Super Admin (Developer):** `01000000001` / `Super@1234`
- **Admin (Marioma):** `01000000002` / `Marioma@1234`
- **Clients:** Register directly from the UI with **Name + WhatsApp Number + Password**.

## Switching to Supabase PostgreSQL
Copy `backend/src/NailsByMarioma.API/appsettings.Supabase.example.json` settings into `appsettings.Development.json` (or production environment variables) with your Supabase connection string and `"DatabaseProvider": "PostgreSQL"`.
