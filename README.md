# Event Scheduling Web Application

A full-stack event scheduling application built with the PERN stack (PostgreSQL, Express.js, React, Node.js) featuring a modern dark-mode Tailwind CSS UI, JWT authentication, RSVP capacity management, calendar exports, and Docker support.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Screenshots](#screenshots)
- [Setup Instructions](#setup-instructions)
  - [Prerequisites](#prerequisites)
  - [Docker Setup (Recommended)](#docker-setup-recommended)
  - [Database Setup (Local or Supabase)](#database-setup-local-or-supabase)
  - [Server Setup](#server-setup)
  - [Client Setup](#client-setup)
- [Testing](#testing)
- [API Endpoints](#api-endpoints)
- [Dependencies](#dependencies)
- [Image Sources](#image-sources)
- [Usage](#usage)

## Features

### Core Features
1. **User Management**: Signup/login with JWT, instant auth state sync via `AuthContext`, protected routes (`/create-event`, `/edit-event/:id`, `/profile`), and password validation.
2. **Event Management**: Create, edit, and delete events with title, description, date, time, location, category (`General`, `Tech`, `Workshop`, `Meetup`, `Social`, `Sports`), optional max capacity (`max_attendees`), and optional cover image URL.
3. **Join/Leave Events (RSVP System)**: Users can join or leave events with unique RSVP constraints, real-time `is_joined` state, and automatic seat capacity enforcement.
4. **Search, Filter & Pagination**: Server-side search (by title or location), time filter (`All`, `Upcoming`, `Past`), category filter chips, and pagination.

### Extra Features
1. **Profile Page**: Tabs for **Created Events** (with attendee popup and CSV export) and **Joined Events** (with quick leave action).
2. **Calendar Integration**: Add events directly to Google Calendar or download standard `.ics` calendar files.
3. **Toast Notifications**: Global non-blocking toast notifications for user actions and errors.
4. **Modern Dark UI & Responsive Design**: Tailwind CSS dark theme with amber accents, responsive mobile navbar, and route-level code splitting (`React.lazy` + `Suspense`).
5. **Security & Performance**: Shared PostgreSQL connection pool, indexed database queries, single-query joins (eliminating N+1 queries), security headers, and `/api` rate limiting.
6. **Image Slider**: Auto-swapping hero carousel on the Events List page using `react-slick` with optimized progressive JPEG assets.
7. **About Us & Contact Us Pages**: Informational and contact pages.

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, React Router, Axios, Tailwind CSS, React Slick |
| **Backend** | Node.js, Express.js, JWT, bcryptjs |
| **Database** | PostgreSQL (Local or Supabase) |
| **DevOps & Testing** | Docker, Docker Compose, Node built-in test runner (`node --test`) |

## Project Structure

```
Event-Scheduling/
├── client/                          # React frontend
│   ├── public/                      # Static assets (index.html, manifest.json)
│   ├── src/
│   │   ├── assets/images/           # Optimized slider images (sourced from Pixabay)
│   │   ├── components/
│   │   │   ├── AboutUs.js           # About Us page
│   │   │   ├── ContactUs.js         # Contact Us page
│   │   │   ├── CreateEvent.js       # Create event form
│   │   │   ├── EditEvent.js         # Edit event form
│   │   │   ├── EventDetails.js      # Event details + calendar export + attendees
│   │   │   ├── EventsList.js        # Hero slider, search/category filters, pagination
│   │   │   ├── Footer.js            # Footer component
│   │   │   ├── Login.js             # Login form
│   │   │   ├── Navbar.js            # Sticky responsive navbar
│   │   │   ├── Profile.js           # Created & Joined events + CSV export modal
│   │   │   ├── ProtectedRoute.js    # Auth route guard
│   │   │   └── Signup.js            # Signup form
│   │   ├── context/
│   │   │   ├── AuthContext.js       # Global auth state
│   │   │   └── ToastContext.js      # Global toast notifications
│   │   ├── api.js                   # Centralized Axios instance + auth interceptor
│   │   ├── App.js                   # Routes with React.lazy code splitting
│   │   └── index.css                # Tailwind CSS entry & custom theme styles
│   ├── Dockerfile                   # Multi-stage Nginx build for client
│   ├── package.json
│   └── tailwind.config.js
├── server/                          # Express backend
│   ├── middleware/
│   │   └── auth.js                  # JWT auth & optionalAuth middleware
│   ├── routes/
│   │   ├── auth.js                  # Signup & login routes
│   │   └── events.js                # Event CRUD, RSVP, joined, and .ics routes
│   ├── database.sql                 # PostgreSQL schema & indexes
│   ├── db.js                        # Shared PostgreSQL connection pool
│   ├── index.js                     # Express app, security headers, rate limiter
│   ├── test.js                      # Automated API integration tests
│   ├── Dockerfile                   # Node.js server container
│   └── package.json
├── docker-compose.yml               # Full-stack Docker Compose (db + server + client)
└── README.md
```

## Screenshots

### Homepage Before Login
![Homepage](screenshots/Homepage.png)

### Signup Page
![Signup Page](screenshots/Signuppage.png)

### Signin Page
![Signin Page](screenshots/Signpage.png)

### Homepage After Login
![Homepage After Login](screenshots/HomepageAfterlogin.png)

### Create Event Page
![Create Event Page](screenshots/Createeventpage.png)

### Event Page
![Event Page](screenshots/Eventpage.png)

### Profile Page
![Profile Page](screenshots/Profilepage.png)

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher recommended)
- npm
- PostgreSQL (local installation, Docker, or a [Supabase](https://supabase.com/) project)

### Docker Setup (Recommended)

Run the entire stack (`postgres`, `server`, and `client`) with one command:

```bash
docker compose up --build
```

- Client: `http://localhost:3000`
- Server API: `http://localhost:5001`

### Database Setup (Local or Supabase)

1. Run the SQL script in [server/database.sql](server/database.sql) against your PostgreSQL or Supabase SQL Editor to create the `users`, `events`, and `event_attendees` tables along with performance indexes.

### Server Setup

1. Navigate to the server directory and install dependencies:
   ```bash
   cd server
   npm install
   ```

2. Create a `.env` file in `server/` (see `server/.env.example`):
   ```env
   PORT=5001
   JWT_SECRET=your_jwt_secret_key_here
   DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/event_scheduling
   # Optional: set DB_SSL=false if your local PostgreSQL does not use SSL
   ```

3. Start the server:
   ```bash
   npm run dev   # or npm start
   ```

The server will run on `http://localhost:5001`.

### Client Setup

1. Navigate to the client directory and install dependencies:
   ```bash
   cd client
   npm install
   ```

2. Create a `.env` file in `client/`:
   ```env
   REACT_APP_API_URL=http://localhost:5001
   ```

3. Start the development server:
   ```bash
   npm start
   ```

The application will be available at `http://localhost:3000` (or another port if `3000` is in use).

## Testing

Run the backend integration test suite (uses Node's built-in test runner against the configured `DATABASE_URL`):

```bash
cd server
npm test
```

## API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | User registration (`name`, `email`, `password` min 6 chars) |
| POST | `/api/auth/login` | User login (`email`, `password`) |

### Event Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | List events with `search`, `category`, `filter`, `page`, `limit`, and `is_joined` (optional auth) |
| GET | `/api/events/created` | Get events created by the logged-in user with attendees (authenticated) |
| GET | `/api/events/joined` | Get events joined by the logged-in user (authenticated) |
| GET | `/api/events/:id` | Get single event details with attendees (public) |
| GET | `/api/events/:id/attendees` | Get attendees for a specific event (public) |
| GET | `/api/events/:id/ics` | Download `.ics` calendar file for an event (public) |
| POST | `/api/events` | Create new event (authenticated) |
| PUT | `/api/events/:id` | Update event (authenticated, creator only) |
| DELETE | `/api/events/:id` | Delete event (authenticated, creator only) |
| PUT | `/api/events/created/:id` | Update event from profile (authenticated, creator only) |
| DELETE | `/api/events/created/:id` | Delete event from profile (authenticated, creator only) |
| POST | `/api/events/:id/join` | Join event; enforces `max_attendees` capacity (authenticated) |
| POST | `/api/events/:id/leave` | Leave event (authenticated) |

## Dependencies

### Client Dependencies

| Package | Purpose |
|---------|---------|
| react, react-dom | Core React UI library |
| react-router-dom | Client-side routing |
| axios | HTTP client with centralized auth interceptor |
| react-slick, slick-carousel | Image carousel component |
| tailwindcss | Utility-first CSS framework |
| web-vitals | Performance monitoring |

### Server Dependencies

| Package | Purpose |
|---------|---------|
| express | Web framework for Node.js |
| pg | PostgreSQL client & connection pool |
| jsonwebtoken | JWT authentication |
| bcryptjs | Password hashing |
| dotenv | Environment variable loading |

## Image Sources

All slider images in `client/src/assets/images/` (`pic1.jpg`–`pic4.jpg`) are sourced from [Pixabay](https://pixabay.com/) and optimized for web delivery.

## Usage

1. **Register / Login**: Create an account or sign in.
2. **Browse & Filter Events**: Search by title/location, filter by category or upcoming/past, and paginate through events.
3. **Create Events**: Publish events with optional capacity limits, categories, and cover images.
4. **RSVP & Calendar**: Join or leave events, add to Google Calendar, or download `.ics` files.
5. **Profile Management**: Manage created events, view/export attendee CSVs, and track joined events.
