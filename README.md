# AI Travel Planner (RoamAI)

A production-ready full-stack AI-powered travel planner that generates customized travel plans, interactive day-by-day itineraries, seasonal packing checklists, and local hotel suggestions. Powered by **Next.js 15 App Router**, **TypeScript**, **Tailwind CSS**, **Node.js**, **Express**, **MongoDB (Mongoose)**, and **Google Gemini 2.5 Flash**.

---

## Table of Contents
- [Features](#features)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Database Schema & Models](#database-schema--models)
- [Authentication Flow](#authentication-flow)
- [Gemini 2.5 Flash Workflows & Retry Logic](#gemini-25-flash-workflows--retry-logic)
- [Weather Packing Assistant](#weather-packing-assistant)
- [API Documentation](#api-documentation)
- [Local Setup & Installation](#local-setup--installation)
- [Deployment Guide](#deployment-guide)
  - [Backend Deployment (Render)](#backend-deployment-render)
  - [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
- [Known Limitations](#known-limitations)

---

## Features

- **JWT Authentication & Strict Isolation**: Secure registration and login flow. Users can only access, view, or modify their own generated trips.
- **AI-Powered Itinerary Generator**: Integrates with `gemini-2.5-flash` to build custom itineraries based on destination, duration, budget tier, travel season, and interests.
- **Regenerate Day (AI-Refining)**: Instantly re-plan any single day’s activities utilizing AI, ensuring other days remain unchanged.
- **Interactive Day-by-Day Editing**: Inline draft editing allows users to add new activities, remove unplanned stops, or modify titles, descriptions, and budgets manually.
- **Weather Packing Assistant**: Generates seasonal checklists categorized into *Documents*, *Clothing*, *Gear*, and *Accessories*. Packing checkboxes are saved and persisted to MongoDB.
- **Budget Category Expense Charting**: Visual breakdown of estimated expenses across Accommodation, Food, Transportation, Activities, and Miscellaneous.
- **Modern Responsive UI**: Dark glassmorphic design system using Tailwind CSS with beautiful micro-animations and transitions.

---

## Architecture & Tech Stack

```mermaid
graph TD
  subgraph Client (Next.js 15)
    A[Interactive Dashboard] -->|Plan Custom Trip| B[Planner Form]
    A -->|View Details| C[Trip Details Page]
    C -->|Local Edits| D[Itinerary Timeline]
    C -->|Save State| E[Weather Packing Assistant]
  end

  subgraph API Server (Node/Express)
    F[JWT Middleware] -->|Route Guard| G[Trip Controller]
    G -->|AI Generation| H[Gemini 2.5 Flash API]
    G -->|Persist Data| I[(MongoDB Atlas)]
  end

  Client -->|Secured HTTP Requests| F
```

### Stack Details
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, Lucide Icons, Fetch API wrapper.
- **Backend**: Node.js, Express, JSON Web Token (JWT) authorization, Bcrypt.js password hashing.
- **Database**: MongoDB Atlas using Mongoose ODM.
- **AI Engine**: Google Gen AI SDK utilizing `gemini-2.5-flash` for structured JSON output.

---

## Database Schema & Models

### User Model
- `name` (String, required): User's full name.
- `email` (String, unique, required): Email address.
- `password` (String, required): Bcyrpt hashed password.

### Trip Model
- `userId` (ObjectId, ref: 'User', required): Reference to the owning user.
- `destination` (String, required): Destination name.
- `durationDays` (Number, required): Number of days of the trip.
- `budgetTier` (String, enum: `['Low', 'Medium', 'High']`, required): Selected budget tier.
- `interests` (Array of Strings): Selected interests.
- `season` (String, enum: `['Spring', 'Summer', 'Autumn', 'Winter']`): Expected travel season.
- `itinerary` (Mixed Array): List of day-by-day plans, containing:
  - `dayNumber` (Number)
  - `activities` (Array of objects containing `timeOfDay`, `title`, `description`, and `estimatedCostUSD`)
- `hotels` (Mixed Array): List of hotels containing `name`, `rating`, `priceRange`, `description`, and `location`.
- `packingList` (Mixed Object): Categorized items containing:
  - `documents` (Array of `{ item: string, packed: boolean }`)
  - `clothing` (Array of `{ item: string, packed: boolean }`)
  - `gear` (Array of `{ item: string, packed: boolean }`)
  - `accessories` (Array of `{ item: string, packed: boolean }`)
- `estimatedBudget` (Mixed Object): Categories mapped to numeric estimations.

---

## Authentication Flow

1. **User Sign Up**: User provides `name`, `email`, and `password`. The password is encrypted using Bcrypt (10 rounds) and saved. A JWT is issued.
2. **User Sign In**: Authenticates credentials and returns a signed JWT.
3. **Route Guarding**: The client saves the JWT token in `localStorage`. All HTTP requests to the backend include the `Authorization: Bearer <token>` header.
4. **JWT Middleware**: Authenticates the token, extracts the user payload, and attaches `req.user` to the request pipeline.
5. **Strict Isolation**: Database operations enforce ownership checks:
   ```javascript
   if (trip.userId.toString() !== req.user.id) {
     return res.status(401).json({ message: 'Not authorized' });
   }
   ```

---

## Gemini 2.5 Flash Workflows & Retry Logic

To handle transient API hiccups, network disruptions, or rate limits (HTTP 429), our backend implements a **3-attempt Exponential Backoff Retry Mechanism** for AI generations.

```javascript
const callGeminiWithRetry = async (model, prompt, retries = 3, initialDelay = 1000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      return result;
    } catch (error) {
      if (attempt === retries) throw error;
      const backoffDelay = initialDelay * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, backoffDelay));
    }
  }
};
```
If all attempts fail, the controller catches the error and falls back to a locally constructed **Mock Itinerary** context to guarantee the application does not crash.

---

## Weather Packing Assistant

Preparing for varying destinations requires adaptive luggage lists. By choosing the **Season** in the checklist, RoamAI queries Gemini or mock models to generate specific items:
- **Documents 📄**: Visas, ticket copies, and transit prints.
- **Clothing 👕**: Thermals/heavy coats for Winter, or breathable fabrics for Summer.
- **Gear 🔌**: Target country adapters, power banks, and electronic essentials.
- **Accessories 🕶️**: Umbrella for autumn, sunscreen/glasses for summer.

When checking off items, the frontend issues a prompt updates request, updating `packingList` in MongoDB to persist checklist state across logins and refreshes.

---

## API Documentation

All trip routes are protected and require `Authorization: Bearer <token>`.

### Authentication Routes
- `POST /api/auth/register`: Create a new user. Returns user details and JWT token.
- `POST /api/auth/login`: Authenticate credentials. Returns user details and JWT token.

### Trip Operations Routes
- `POST /api/trips/generate`: Generates an itinerary using Gemini 2.5 (returns JSON, does not save).
- `POST /api/trips/create`: Persist a generated itinerary to MongoDB.
- `GET /api/trips`: Fetch all trips created by the logged-in user.
- `GET /api/trips/:id`: Retrieve a specific trip (enforces ownership).
- `PUT /api/trips/:id`: Update trip details, itinerary activities, or checklist states.
- `DELETE /api/trips/:id`: Remove a trip from the database.
- `POST /api/trips/:id/regenerate-day`: Re-generate a single day's activities without modifying the other days.
- `POST /api/trips/:id/generate-packing`: Re-generate/update packing list items for a chosen season.

---

## Local Setup & Installation

### Prerequisite
- Node.js (v18+)
- MongoDB connection string (local or MongoDB Atlas)
- Google Gemini API Key (obtained from Google AI Studio)

### 1. Configure the Backend
Navigate to the `backend/` folder and install dependencies:
```bash
cd backend
npm install
```
Create a `.env` file in the `backend/` folder:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/travelplanner
JWT_SECRET=your_super_secret_jwt_key
GEMINI_API_KEY=your_google_gemini_api_key
```
Start the backend server in development mode:
```bash
npm run dev
```

### 2. Configure the Frontend
Navigate to the `frontend/` folder and install dependencies:
```bash
cd ../frontend
npm install
```
Create a `.env.local` file in the `frontend/` folder:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
Start the Next.js compiler:
```bash
npm run dev
```
Open `http://localhost:3000` in your web browser.

---

## Deployment Guide

### Backend Deployment (Render)

1. **Create Web Service**: Set up a new Web Service on Render and link it to your GitHub repository.
2. **Configure Environment**: Under **Environment Variables**, add the variables:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `GEMINI_API_KEY`
   - `PORT=10000`
3. **Build & Start Command**:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Copy the Render service URL (e.g., `https://travel-planner-api.onrender.com`).

### Frontend Deployment (Vercel)

1. **Deploy Repository**: Import your repository on Vercel.
2. **Framework Preset**: Select **Next.js**.
3. **Root Directory**: Set to `frontend`.
4. **Environment Variables**:
   - Add `NEXT_PUBLIC_API_URL` matching your Render service URL + `/api` suffix (e.g., `https://travel-planner-api.onrender.com/api`).
5. Click **Deploy**. Vercel will automatically build the Next.js application.

---

## Known Limitations

- **Gemini API Limits**: Free-tier Gemini keys have request limits per minute. The exponential backoff retry mechanism handles occasional rate limits, but heavy concurrent loads might trigger fallbacks to mock data.
- **Offline Mode**: Local caching is not supported. An active network connection is required to fetch details or generate checklists.
